import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import { z } from 'zod';
import { userService } from '../service/user.service.js';
import { authenticate, authorize } from '../../../shared/middleware/auth.js';

// Validation schemas
const updateSchema = z.object({
  email: z.string().email().optional(),
  firstName: z.string().min(1).optional(),
  lastName: z.string().min(1).optional(),
});

const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'Current password required'),
  newPassword: z.string().min(8, 'New password must be at least 8 characters'),
});

type UpdateBody = z.infer<typeof updateSchema>;
type ChangePasswordBody = z.infer<typeof changePasswordSchema>;

export default async function userRoutes(fastify: FastifyInstance) {
  // All routes require authentication
  fastify.addHook('preHandler', authenticate);

  // GET /users - Get all users (Admin only)
  fastify.get('/', {
    preHandler: [authorize('admin')],
    schema: {
      description: 'Get all users (Admin only)',
      tags: ['Users'],
      security: [{ bearerAuth: [] }],
      querystring: {
        type: 'object',
        properties: {
          page: { type: 'integer', default: 1 },
          limit: { type: 'integer', default: 10 },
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
                properties: {
                  id: { type: 'string' },
                  email: { type: 'string' },
                  firstName: { type: 'string' },
                  lastName: { type: 'string' },
                  role: { type: 'string' },
                },
              },
            },
            pagination: {
              type: 'object',
              properties: {
                page: { type: 'integer' },
                limit: { type: 'integer' },
                total: { type: 'integer' },
              },
            },
          },
        },
      },
    },
  }, async (request: FastifyRequest<{ Querystring: { page?: number; limit?: number } }>, reply) => {
    try {
      const { page = 1, limit = 10 } = request.query;
      const result = await userService.getAll(page, limit);
      return reply.send({
        success: true,
        data: result.users,
        pagination: {
          page: result.page,
          limit: result.limit,
          total: result.total,
          pages: Math.ceil(result.total / result.limit),
        },
      });
    } catch (error: any) {
      return reply.status(error.statusCode || 500).send({
        success: false,
        message: error.message,
      });
    }
  });

  // GET /users/:id - Get user by ID
  fastify.get<{ Params: { id: string } }>('/:id', {
    schema: {
      description: 'Get user by ID',
      tags: ['Users'],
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
      const user = await userService.getById(request.params.id);
      return reply.send({
        success: true,
        data: user,
      });
    } catch (error: any) {
      return reply.status(error.statusCode || 500).send({
        success: false,
        message: error.message,
      });
    }
  });

  // PUT /users/:id - Update user
  fastify.put<{ Params: { id: string }; Body: UpdateBody }>('/:id', {
    schema: {
      description: 'Update user',
      tags: ['Users'],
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
          email: { type: 'string', format: 'email' },
          firstName: { type: 'string' },
          lastName: { type: 'string' },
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

      const user = await userService.update(request.params.id, validation.data);
      return reply.send({
        success: true,
        message: 'User updated successfully',
        data: user,
      });
    } catch (error: any) {
      return reply.status(error.statusCode || 500).send({
        success: false,
        message: error.message,
      });
    }
  });

  // DELETE /users/:id - Delete user (Admin only)
  fastify.delete<{ Params: { id: string } }>('/:id', {
    preHandler: [authorize('admin')],
    schema: {
      description: 'Delete user (Admin only)',
      tags: ['Users'],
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
      await userService.delete(request.params.id);
      return reply.send({
        success: true,
        message: 'User deleted successfully',
      });
    } catch (error: any) {
      return reply.status(error.statusCode || 500).send({
        success: false,
        message: error.message,
      });
    }
  });

  // POST /users/change-password - Change password
  fastify.post<{ Body: ChangePasswordBody }>('/change-password', {
    schema: {
      description: 'Change password',
      tags: ['Users'],
      security: [{ bearerAuth: [] }],
      body: {
        type: 'object',
        required: ['currentPassword', 'newPassword'],
        properties: {
          currentPassword: { type: 'string' },
          newPassword: { type: 'string', minLength: 8 },
        },
      },
    },
  }, async (request, reply) => {
    try {
      const validation = changePasswordSchema.safeParse(request.body);
      if (!validation.success) {
        return reply.status(400).send({
          success: false,
          message: 'Validation error',
          errors: validation.error.errors,
        });
      }

      await userService.changePassword(
        request.user!.userId,
        validation.data.currentPassword,
        validation.data.newPassword
      );
      
      return reply.send({
        success: true,
        message: 'Password changed successfully',
      });
    } catch (error: any) {
      return reply.status(error.statusCode || 500).send({
        success: false,
        message: error.message,
      });
    }
  });
}

