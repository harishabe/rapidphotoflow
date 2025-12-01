import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import { z } from 'zod';
import { classificationService } from './classification.service.js';
import { authenticate, authorize } from '../../shared/middleware/auth.js';
import { EVENT_CATEGORIES } from './classification.model.js';

// Validation schemas
const classifyPhotoSchema = z.object({
  photoId: z.string().uuid(),
  model: z.enum(['gpt-4o', 'gpt-4o-mini', 'gpt-4-turbo']).optional(),
  sync: z.boolean().optional(),
});

const classifyBatchSchema = z.object({
  photoIds: z.array(z.string().uuid()).min(1).max(100),
  model: z.enum(['gpt-4o', 'gpt-4o-mini', 'gpt-4-turbo']).optional(),
});

const classifyAllSchema = z.object({
  model: z.enum(['gpt-4o', 'gpt-4o-mini', 'gpt-4-turbo']).optional(),
});

export default async function classificationRoutes(fastify: FastifyInstance) {
  // All routes require authentication
  fastify.addHook('preHandler', authenticate);

  /**
   * POST /classification/classify - Classify a single photo
   */
  fastify.post<{ Body: z.infer<typeof classifyPhotoSchema> }>('/classify', {
    schema: {
      description: 'Classify a single photo using AI',
      tags: ['Classification'],
      security: [{ bearerAuth: [] }],
      body: {
        type: 'object',
        required: ['photoId'],
        properties: {
          photoId: { type: 'string', format: 'uuid' },
          model: { type: 'string', enum: ['gpt-4o', 'gpt-4o-mini', 'gpt-4-turbo'] },
          sync: { type: 'boolean', description: 'If true, classify synchronously and return result' },
        },
      },
      response: {
        200: {
          type: 'object',
          properties: {
            success: { type: 'boolean' },
            message: { type: 'string' },
            data: {
              type: 'object',
              properties: {
                id: { type: 'string' },
                photoId: { type: 'string' },
                status: { type: 'string' },
                category: { type: 'string' },
                confidence: { type: 'number' },
                tags: { type: 'array', items: { type: 'string' } },
              },
            },
          },
        },
      },
    },
  }, async (request, reply) => {
    try {
      const validation = classifyPhotoSchema.safeParse(request.body);
      if (!validation.success) {
        return reply.status(400).send({
          success: false,
          message: 'Validation error',
          errors: validation.error.errors,
        });
      }

      const { photoId, model, sync } = validation.data;

      const classification = await classificationService.classifyPhoto(photoId, {
        model,
        sync,
      });

      return reply.send({
        success: true,
        message: sync ? 'Photo classified successfully' : 'Photo queued for classification',
        data: classification,
      });
    } catch (error: any) {
      return reply.status(error.statusCode || 500).send({
        success: false,
        message: error.message,
      });
    }
  });

  /**
   * POST /classification/batch - Classify multiple photos
   */
  fastify.post<{ Body: z.infer<typeof classifyBatchSchema> }>('/batch', {
    schema: {
      description: 'Queue multiple photos for classification',
      tags: ['Classification'],
      security: [{ bearerAuth: [] }],
      body: {
        type: 'object',
        required: ['photoIds'],
        properties: {
          photoIds: { type: 'array', items: { type: 'string' }, maxItems: 100 },
          model: { type: 'string', enum: ['gpt-4o', 'gpt-4o-mini', 'gpt-4-turbo'] },
        },
      },
    },
  }, async (request, reply) => {
    try {
      const validation = classifyBatchSchema.safeParse(request.body);
      if (!validation.success) {
        return reply.status(400).send({
          success: false,
          message: 'Validation error',
          errors: validation.error.errors,
        });
      }

      const { photoIds, model } = validation.data;

      const result = await classificationService.classifyBatch(photoIds, { model });

      return reply.send({
        success: true,
        message: `Queued ${result.queued} photos for classification`,
        data: result,
      });
    } catch (error: any) {
      return reply.status(error.statusCode || 500).send({
        success: false,
        message: error.message,
      });
    }
  });

  /**
   * POST /classification/classify-all - Classify all user's unclassified photos
   */
  fastify.post<{ Body: z.infer<typeof classifyAllSchema> }>('/classify-all', {
    schema: {
      description: "Queue all user's unclassified photos for classification",
      tags: ['Classification'],
      security: [{ bearerAuth: [] }],
      body: {
        type: 'object',
        properties: {
          model: { type: 'string', enum: ['gpt-4o', 'gpt-4o-mini', 'gpt-4-turbo'] },
        },
      },
    },
  }, async (request, reply) => {
    try {
      const validation = classifyAllSchema.safeParse(request.body || {});
      if (!validation.success) {
        return reply.status(400).send({
          success: false,
          message: 'Validation error',
          errors: validation.error.errors,
        });
      }

      const result = await classificationService.classifyAllUserPhotos(
        request.user!.userId,
        { model: validation.data.model }
      );

      return reply.send({
        success: true,
        message: `Queued ${result.queued} photos for classification`,
        data: result,
      });
    } catch (error: any) {
      return reply.status(error.statusCode || 500).send({
        success: false,
        message: error.message,
      });
    }
  });

  /**
   * GET /classification/:photoId - Get classification for a photo
   */
  fastify.get<{ Params: { photoId: string } }>('/:photoId', {
    schema: {
      description: 'Get classification for a photo',
      tags: ['Classification'],
      security: [{ bearerAuth: [] }],
      params: {
        type: 'object',
        properties: {
          photoId: { type: 'string', format: 'uuid' },
        },
      },
    },
  }, async (request, reply) => {
    try {
      const classification = await classificationService.getClassification(request.params.photoId);

      if (!classification) {
        return reply.status(404).send({
          success: false,
          message: 'Classification not found',
        });
      }

      return reply.send({
        success: true,
        data: classification,
      });
    } catch (error: any) {
      return reply.status(error.statusCode || 500).send({
        success: false,
        message: error.message,
      });
    }
  });

  /**
   * GET /classification/my-classifications - Get user's classifications
   */
  fastify.get('/my-classifications', {
    schema: {
      description: "Get current user's classifications",
      tags: ['Classification'],
      security: [{ bearerAuth: [] }],
      querystring: {
        type: 'object',
        properties: {
          status: { type: 'string', enum: ['pending', 'processing', 'completed', 'failed'] },
          category: { type: 'string', enum: EVENT_CATEGORIES as unknown as string[] },
          page: { type: 'integer', default: 1 },
          limit: { type: 'integer', default: 20 },
        },
      },
    },
  }, async (request: FastifyRequest<{ Querystring: { status?: string; category?: string; page?: number; limit?: number } }>, reply) => {
    try {
      const { status, category, page, limit } = request.query;

      const result = await classificationService.getUserClassifications(
        request.user!.userId,
        { status, category, page, limit }
      );

      return reply.send({
        success: true,
        data: result.classifications,
        pagination: result.pagination,
      });
    } catch (error: any) {
      return reply.status(error.statusCode || 500).send({
        success: false,
        message: error.message,
      });
    }
  });

  /**
   * GET /classification/stats - Get user's classification statistics
   */
  fastify.get('/stats', {
    schema: {
      description: "Get user's classification statistics",
      tags: ['Classification'],
      security: [{ bearerAuth: [] }],
    },
  }, async (request, reply) => {
    try {
      const stats = await classificationService.getUserStats(request.user!.userId);

      return reply.send({
        success: true,
        data: stats,
      });
    } catch (error: any) {
      return reply.status(error.statusCode || 500).send({
        success: false,
        message: error.message,
      });
    }
  });

  /**
   * GET /classification/by-category/:category - Get photos by category
   */
  fastify.get<{ Params: { category: string }; Querystring: { page?: number; limit?: number } }>('/by-category/:category', {
    schema: {
      description: 'Get photos by classification category',
      tags: ['Classification'],
      security: [{ bearerAuth: [] }],
      params: {
        type: 'object',
        properties: {
          category: { type: 'string', enum: EVENT_CATEGORIES as unknown as string[] },
        },
      },
      querystring: {
        type: 'object',
        properties: {
          page: { type: 'integer', default: 1 },
          limit: { type: 'integer', default: 20 },
        },
      },
    },
  }, async (request, reply) => {
    try {
      const { category } = request.params;
      const { page, limit } = request.query;

      const result = await classificationService.getPhotosByCategory(
        request.user!.userId,
        category as any,
        { page, limit }
      );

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

  /**
   * POST /classification/retry/:photoId - Retry failed classification
   */
  fastify.post<{ Params: { photoId: string } }>('/retry/:photoId', {
    schema: {
      description: 'Retry failed classification',
      tags: ['Classification'],
      security: [{ bearerAuth: [] }],
      params: {
        type: 'object',
        properties: {
          photoId: { type: 'string', format: 'uuid' },
        },
      },
    },
  }, async (request, reply) => {
    try {
      const classification = await classificationService.retryClassification(request.params.photoId);

      return reply.send({
        success: true,
        message: 'Classification retry queued',
        data: classification,
      });
    } catch (error: any) {
      return reply.status(error.statusCode || 500).send({
        success: false,
        message: error.message,
      });
    }
  });

  /**
   * GET /classification/queue-stats - Get queue statistics
   */
  fastify.get('/queue-stats', {
    schema: {
      description: 'Get classification queue statistics',
      tags: ['Classification'],
      security: [{ bearerAuth: [] }],
    },
  }, async (request, reply) => {
    try {
      const stats = await classificationService.getQueueStats();

      return reply.send({
        success: true,
        data: stats,
      });
    } catch (error: any) {
      return reply.status(error.statusCode || 500).send({
        success: false,
        message: error.message,
      });
    }
  });

  /**
   * GET /classification/estimate-cost - Estimate classification cost
   */
  fastify.get<{ Querystring: { count: number; model?: string } }>('/estimate-cost', {
    schema: {
      description: 'Estimate cost for classifying photos',
      tags: ['Classification'],
      security: [{ bearerAuth: [] }],
      querystring: {
        type: 'object',
        required: ['count'],
        properties: {
          count: { type: 'integer', minimum: 1 },
          model: { type: 'string', enum: ['gpt-4o', 'gpt-4o-mini', 'gpt-4-turbo'] },
        },
      },
    },
  }, async (request, reply) => {
    try {
      const { count, model = 'gpt-4o' } = request.query;
      const estimate = classificationService.getEstimatedCost(count, model);

      return reply.send({
        success: true,
        data: estimate,
      });
    } catch (error: any) {
      return reply.status(error.statusCode || 500).send({
        success: false,
        message: error.message,
      });
    }
  });

  /**
   * GET /classification/categories - Get all available categories
   */
  fastify.get('/categories', {
    schema: {
      description: 'Get all available classification categories',
      tags: ['Classification'],
      security: [{ bearerAuth: [] }],
    },
  }, async (request, reply) => {
    return reply.send({
      success: true,
      data: EVENT_CATEGORIES,
    });
  });
}

