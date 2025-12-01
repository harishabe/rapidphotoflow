import { FastifyInstance, FastifyRequest } from 'fastify';
import { z } from 'zod';
import { photoService } from '../service/photo.service.js';
import { authenticate, authorize } from '../../../shared/middleware/auth.js';

// Validation schemas
const createSchema = z.object({
  filename: z.string().min(1, 'Filename required'),
  originalUrl: z.string().min(1, 'Original URL required'),
  mimeType: z.string().optional(),
  size: z.number().optional(),
});

const updateSchema = z.object({
  status: z.enum(['pending', 'processing', 'completed', 'failed']).optional(),
});

type CreateBody = z.infer<typeof createSchema>;
type UpdateBody = z.infer<typeof updateSchema>;

export default async function photoRoutes(fastify: FastifyInstance) {
  // All routes require authentication
  fastify.addHook('preHandler', authenticate);

  // POST /photos - Upload new photo
  fastify.post<{ Body: CreateBody }>('/', {
    schema: {
      description: 'Upload a new photo',
      tags: ['Photos'],
      security: [{ bearerAuth: [] }],
      body: {
        type: 'object',
        required: ['filename', 'originalUrl'],
        properties: {
          filename: { type: 'string' },
          originalUrl: { type: 'string' },
          mimeType: { type: 'string' },
          size: { type: 'integer' },
        },
      },
      response: {
        201: {
          type: 'object',
          properties: {
            success: { type: 'boolean' },
            message: { type: 'string' },
            data: {
              type: 'object',
              properties: {
                id: { type: 'string' },
                filename: { type: 'string' },
                originalUrl: { type: 'string' },
                status: { type: 'string' },
              },
            },
          },
        },
      },
    },
  }, async (request, reply) => {
    try {
      const validation = createSchema.safeParse(request.body);
      if (!validation.success) {
        return reply.status(400).send({
          success: false,
          message: 'Validation error',
          errors: validation.error.errors,
        });
      }

      const photo = await photoService.create({
        ...validation.data,
        uploadedBy: request.user!.userId,
      });

      return reply.status(201).send({
        success: true,
        message: 'Photo uploaded successfully',
        data: photo,
      });
    } catch (error: any) {
      return reply.status(error.statusCode || 500).send({
        success: false,
        message: error.message,
      });
    }
  });

  // GET /photos/my-photos - Get current user's photos
  fastify.get('/my-photos', {
    schema: {
      description: "Get current user's photos",
      tags: ['Photos'],
      security: [{ bearerAuth: [] }],
      querystring: {
        type: 'object',
        properties: {
          status: { type: 'string', enum: ['pending', 'processing', 'completed', 'failed'] },
          page: { type: 'integer', default: 1 },
          limit: { type: 'integer', default: 10 },
          imageType: { type: 'string', enum: ['thumbnail', 'optimized', 'original'] },
        },
      },
    },
  }, async (request: FastifyRequest<{ Querystring: { status?: string; page?: number; limit?: number; imageType?: string } }>, reply) => {
    try {
      // Ensure user is authenticated and has a userId
      if (!request.user?.userId) {
        return reply.status(401).send({
          success: false,
          message: 'Unauthorized - User ID not found',
        });
      }

      const userId = request.user.userId;
      const { status, page = 1, limit = 10, imageType } = request.query;
      
      // Always use the authenticated user's ID - never trust client input
      const result = await photoService.getByUser(userId, { 
        status, 
        page, 
        limit,
        imageType: imageType as 'thumbnail' | 'optimized' | 'original' | undefined,
      });
      
      return reply.send({
        success: true,
        data: result.photos,
        pagination: result.pagination,
      });
    } catch (error: any) {
      return reply.status(error.statusCode || 500).send({
        success: false,
        message: error.message,
      });
    }
  });

  // GET /photos/processing-queue - Get processing queue status
  fastify.get('/processing-queue', {
    schema: {
      description: 'Get processing queue status',
      tags: ['Photos'],
      security: [{ bearerAuth: [] }],
      response: {
        200: {
          type: 'object',
          properties: {
            success: { type: 'boolean' },
            data: {
              type: 'object',
              properties: {
                pending: { type: 'integer' },
                processing: { type: 'integer' },
                completed: { type: 'integer' },
                failed: { type: 'integer' },
                total: { type: 'integer' },
              },
            },
          },
        },
      },
    },
  }, async (request, reply) => {
    try {
      // Ensure user is authenticated and has a userId
      if (!request.user?.userId) {
        return reply.status(401).send({
          success: false,
          message: 'Unauthorized - User ID not found',
        });
      }

      const userId = request.user.userId;
      // Always use the authenticated user's ID - never trust client input
      const result = await photoService.getQueueStatus(userId);
      return reply.send({
        success: true,
        data: result,
      });
    } catch (error: any) {
      return reply.status(error.statusCode || 500).send({
        success: false,
        message: error.message,
      });
    }
  });

  // GET /photos/storage-used - Get total storage used by user
  fastify.get('/storage-used', {
    preHandler: [authenticate],
    schema: {
      description: 'Get total storage used by the authenticated user',
      tags: ['Photos'],
      security: [{ bearerAuth: [] }],
      response: {
        200: {
          type: 'object',
          properties: {
            success: { type: 'boolean' },
            data: {
              type: 'object',
              properties: {
                storageUsed: { type: 'number' },
              },
            },
          },
        },
      },
    },
  }, async (request, reply) => {
    try {
      // Ensure user is authenticated and has a userId
      if (!request.user?.userId) {
        return reply.status(401).send({
          success: false,
          message: 'Unauthorized - User ID not found',
        });
      }

      const userId = request.user.userId;
      const storageUsed = await photoService.getStorageUsed(userId);
      
      return reply.send({
        success: true,
        data: { storageUsed },
      });
    } catch (error: any) {
      return reply.status(error.statusCode || 500).send({
        success: false,
        message: error.message,
      });
    }
  });

  // GET /photos/recent-activity - Get recent activity (recent uploads)
  fastify.get('/recent-activity', {
    preHandler: [authenticate],
    schema: {
      description: 'Get recent activity (recent photo uploads)',
      tags: ['Photos'],
      security: [{ bearerAuth: [] }],
      querystring: {
        type: 'object',
        properties: {
          limit: { type: 'integer', default: 10, minimum: 1, maximum: 50 },
        },
      },
      response: {
        200: {
          type: 'object',
          properties: {
            success: { type: 'boolean' },
            data: {
              type: 'array',
              items: {
                type: 'object',
              },
            },
          },
        },
      },
    },
  }, async (request: FastifyRequest<{ Querystring: { limit?: number } }>, reply) => {
    try {
      // Ensure user is authenticated and has a userId
      if (!request.user?.userId) {
        return reply.status(401).send({
          success: false,
          message: 'Unauthorized - User ID not found',
        });
      }

      const userId = request.user.userId;
      const limit = request.query.limit || 10;
      
      request.log.info(`[recent-activity] Request from userId: ${userId}, limit: ${limit}`);
      
      // Get recent activity for the authenticated user
      const activities = await photoService.getRecentActivity(userId, limit);
      
      // Ensure we return an array even if empty, and filter out any invalid entries
      const result = Array.isArray(activities) 
        ? activities.filter((item: any) => {
            // Filter out empty objects and ensure we have at least id and a name (originalName or filename)
            return item && 
                   item.id && 
                   (item.originalName || item.filename) &&
                   typeof item.id === 'string' &&
                   item.id.trim() !== '';
          }) 
        : [];
      
      request.log.info(`[recent-activity] Returning ${result.length} activities`);
      
      // Log for debugging if we get empty objects
      if (activities.length > 0 && result.length === 0) {
        request.log.warn(`[recent-activity] All ${activities.length} activities were filtered out as invalid`);
        request.log.warn(`[recent-activity] Sample activity:`, activities[0]);
      }
      
      return reply.send({
        success: true,
        data: result,
      });
    } catch (error: any) {
      return reply.status(error.statusCode || 500).send({
        success: false,
        message: error.message,
      });
    }
  });

  // GET /photos/:id - Get photo by ID (user's own photos only)
  fastify.get<{ Params: { id: string } }>('/:id', {
    schema: {
      description: 'Get photo by ID (user\'s own photos only)',
      tags: ['Photos'],
      security: [{ bearerAuth: [] }],
      params: {
        type: 'object',
        properties: {
          id: { type: 'string', format: 'uuid' },
        },
      },
    },
  }, async (request, reply) => {
    try {
      // Ensure user can only access their own photos
      const photo = await photoService.getById(request.params.id, request.user!.userId);
      return reply.send({
        success: true,
        data: photo,
      });
    } catch (error: any) {
      return reply.status(error.statusCode || 500).send({
        success: false,
        message: error.message,
      });
    }
  });

  // DELETE /photos/all - Delete all photos
  fastify.delete('/all', {
    schema: {
      description: 'Delete all photos for current user',
      tags: ['Photos'],
      security: [{ bearerAuth: [] }],
      response: {
        200: {
          type: 'object',
          properties: {
            success: { type: 'boolean' },
            message: { type: 'string' },
          },
        },
      },
    },
  }, async (request, reply) => {
    try {
      await photoService.deleteAll(request.user!.userId);
      return reply.send({
        success: true,
        message: 'All photos deleted successfully',
      });
    } catch (error: any) {
      return reply.status(error.statusCode || 500).send({
        success: false,
        message: error.message,
      });
    }
  });

  // POST /photos/batch-delete - Delete multiple photos
  fastify.post<{ Body: { ids: string[] } }>('/batch-delete', {
    schema: {
      description: 'Delete multiple photos',
      tags: ['Photos'],
      security: [{ bearerAuth: [] }],
      body: {
        type: 'object',
        required: ['ids'],
        properties: {
          ids: {
            type: 'array',
            items: { type: 'string', format: 'uuid' },
            minItems: 1,
          },
        },
      },
      response: {
        200: {
          type: 'object',
          properties: {
            success: { type: 'boolean' },
            message: { type: 'string' },
          },
        },
      },
    },
  }, async (request, reply) => {
    try {
      const { ids } = request.body;
      await photoService.deleteBatch(ids, request.user!.userId);
      return reply.send({
        success: true,
        message: 'Photos deleted successfully',
      });
    } catch (error: any) {
      return reply.status(error.statusCode || 500).send({
        success: false,
        message: error.message,
      });
    }
  });

  // DELETE /photos/:id - Delete photo
  fastify.delete<{ Params: { id: string } }>('/:id', {
    schema: {
      description: 'Delete photo',
      tags: ['Photos'],
      security: [{ bearerAuth: [] }],
      params: {
        type: 'object',
        properties: {
          id: { type: 'string', format: 'uuid' },
        },
      },
    },
  }, async (request, reply) => {
    try {
      await photoService.delete(request.params.id, request.user!.userId);
      return reply.send({
        success: true,
        message: 'Photo deleted successfully',
      });
    } catch (error: any) {
      return reply.status(error.statusCode || 500).send({
        success: false,
        message: error.message,
      });
    }
  });

  // GET /photos - Get all photos (Admin only)
  fastify.get('/', {
    preHandler: [authorize('admin')],
    schema: {
      description: 'Get all photos (Admin only)',
      tags: ['Photos'],
      security: [{ bearerAuth: [] }],
      querystring: {
        type: 'object',
        properties: {
          status: { type: 'string', enum: ['pending', 'processing', 'completed', 'failed'] },
          page: { type: 'integer', default: 1 },
          limit: { type: 'integer', default: 10 },
        },
      },
    },
  }, async (request: FastifyRequest<{ Querystring: { status?: string; page?: number; limit?: number } }>, reply) => {
    try {
      const { status, page = 1, limit = 10 } = request.query;
      const result = await photoService.getAll({ status, page, limit });
      return reply.send({
        success: true,
        data: result.photos,
        pagination: result.pagination,
      });
    } catch (error: any) {
      return reply.status(error.statusCode || 500).send({
        success: false,
        message: error.message,
      });
    }
  });

  // PUT /photos/:id - Update photo (Admin only)
  fastify.put<{ Params: { id: string }; Body: UpdateBody }>('/:id', {
    preHandler: [authorize('admin')],
    schema: {
      description: 'Update photo status (Admin only)',
      tags: ['Photos'],
      security: [{ bearerAuth: [] }],
      params: {
        type: 'object',
        properties: {
          id: { type: 'string', format: 'uuid' },
        },
      },
      body: {
        type: 'object',
        properties: {
          status: { type: 'string', enum: ['pending', 'processing', 'completed', 'failed'] },
        },
      },
    },
  }, async (request, reply) => {
    try {
      const validation = updateSchema.safeParse(request.body);
      if (!validation.success) {
        return reply.status(400).send({
          success: false,
          message: 'Validation error',
          errors: validation.error.errors,
        });
      }

      const photo = await photoService.update(request.params.id, validation.data);
      return reply.send({
        success: true,
        message: 'Photo updated successfully',
        data: photo,
      });
    } catch (error: any) {
      return reply.status(error.statusCode || 500).send({
        success: false,
        message: error.message,
      });
    }
  });

  // GET /photos/queue/pending - Get pending photos (Admin only)
  fastify.get('/queue/pending', {
    preHandler: [authorize('admin')],
    schema: {
      description: 'Get pending photos queue (Admin only)',
      tags: ['Photos'],
      security: [{ bearerAuth: [] }],
    },
  }, async (request, reply) => {
    try {
      const photos = await photoService.getPending();
      return reply.send({
        success: true,
        data: photos,
      });
    } catch (error: any) {
      return reply.status(error.statusCode || 500).send({
        success: false,
        message: error.message,
      });
    }
  });
}

