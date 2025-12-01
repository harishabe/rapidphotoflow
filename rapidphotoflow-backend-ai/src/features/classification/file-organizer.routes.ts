import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import { z } from 'zod';
import { fileOrganizerService } from './file-organizer.service.js';
import { authenticate } from '../../shared/middleware/auth.js';
import { EVENT_CATEGORIES, EventCategory } from './classification.model.js';

// Validation schemas
const organizePhotoSchema = z.object({
    photoId: z.string().uuid(),
});

const organizePhotosSchema = z.object({
    photoIds: z.array(z.string().uuid()).min(1).max(100),
});

const organizeByCategorySchema = z.object({
    category: z.enum([...EVENT_CATEGORIES] as [EventCategory, ...EventCategory[]]),
});

export default async function fileOrganizerRoutes(fastify: FastifyInstance) {
    // All routes require authentication
    fastify.addHook('preHandler', authenticate);

    /**
     * POST /organize/photo - Organize a single photo into its category folder
     */
    fastify.post<{ Body: z.infer<typeof organizePhotoSchema> }>('/photo', {
        schema: {
            description: 'Organize a classified photo into its category folder',
            tags: ['File Organization'],
            security: [{ bearerAuth: [] }],
            body: {
                type: 'object',
                required: ['photoId'],
                properties: {
                    photoId: { type: 'string', format: 'uuid' },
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
                                photoId: { type: 'string' },
                                filename: { type: 'string' },
                                category: { type: 'string' },
                                oldPath: { type: 'string' },
                                newPath: { type: 'string' },
                                success: { type: 'boolean' },
                                error: { type: 'string' },
                            },
                        },
                    },
                },
            },
        },
    }, async (request, reply) => {
        try {
            const validation = organizePhotoSchema.safeParse(request.body);
            if (!validation.success) {
                return reply.status(400).send({
                    success: false,
                    message: 'Validation error',
                    errors: validation.error.errors,
                });
            }

            const { photoId } = validation.data;
            const result = await fileOrganizerService.organizePhoto(photoId);

            if (!result.success) {
                return reply.status(400).send({
                    success: false,
                    message: result.error || 'Failed to organize photo',
                    data: result,
                });
            }

            return reply.send({
                success: true,
                message: 'Photo organized successfully',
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
     * POST /organize/photos - Organize multiple photos
     */
    fastify.post<{ Body: z.infer<typeof organizePhotosSchema> }>('/photos', {
        schema: {
            description: 'Organize multiple classified photos into their category folders',
            tags: ['File Organization'],
            security: [{ bearerAuth: [] }],
            body: {
                type: 'object',
                required: ['photoIds'],
                properties: {
                    photoIds: { type: 'array', items: { type: 'string' }, maxItems: 100 },
                },
            },
        },
    }, async (request, reply) => {
        try {
            const validation = organizePhotosSchema.safeParse(request.body);
            if (!validation.success) {
                return reply.status(400).send({
                    success: false,
                    message: 'Validation error',
                    errors: validation.error.errors,
                });
            }

            const { photoIds } = validation.data;
            const { results, stats } = await fileOrganizerService.organizePhotos(photoIds);

            return reply.send({
                success: true,
                message: `Organized ${stats.organized} photos, skipped ${stats.skipped}, failed ${stats.failed}`,
                data: {
                    results,
                    stats,
                },
            });
        } catch (error: any) {
            return reply.status(error.statusCode || 500).send({
                success: false,
                message: error.message,
            });
        }
    });

    /**
     * POST /organize/all - Organize all user's classified photos
     */
    fastify.post('/all', {
        schema: {
            description: "Organize all user's classified photos into category folders",
            tags: ['File Organization'],
            security: [{ bearerAuth: [] }],
        },
    }, async (request, reply) => {
        try {
            const userId = request.user!.userId;
            const stats = await fileOrganizerService.organizeUserPhotos(userId);

            return reply.send({
                success: true,
                message: `Organized ${stats.organized} photos into ${Object.keys(stats.byCategory).length} categories`,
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
     * POST /organize/by-category - Organize photos by specific category
     */
    fastify.post<{ Body: z.infer<typeof organizeByCategorySchema> }>('/by-category', {
        schema: {
            description: 'Organize photos of a specific category into their folder',
            tags: ['File Organization'],
            security: [{ bearerAuth: [] }],
            body: {
                type: 'object',
                required: ['category'],
                properties: {
                    category: { type: 'string', enum: EVENT_CATEGORIES as unknown as string[] },
                },
            },
        },
    }, async (request, reply) => {
        try {
            const validation = organizeByCategorySchema.safeParse(request.body);
            if (!validation.success) {
                return reply.status(400).send({
                    success: false,
                    message: 'Validation error',
                    errors: validation.error.errors,
                });
            }

            const { category } = validation.data;
            const userId = request.user!.userId;
            const stats = await fileOrganizerService.organizeByCategory(userId, category);

            return reply.send({
                success: true,
                message: `Organized ${stats.organized} ${category} photos`,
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
     * GET /organize/structure - Get user's folder structure
     */
    fastify.get('/structure', {
        schema: {
            description: "Get user's photo folder structure by category",
            tags: ['File Organization'],
            security: [{ bearerAuth: [] }],
        },
    }, async (request, reply) => {
        try {
            const userId = request.user!.userId;
            const structure = await fileOrganizerService.getUserFolderStructure(userId);

            return reply.send({
                success: true,
                data: structure,
            });
        } catch (error: any) {
            return reply.status(error.statusCode || 500).send({
                success: false,
                message: error.message,
            });
        }
    });

    /**
     * POST /organize/classify-and-organize - Classify and organize photos in one step
     */
    fastify.post<{ Body: { photoIds?: string[] } }>('/classify-and-organize', {
        schema: {
            description: 'Classify photos and immediately organize them into folders',
            tags: ['File Organization'],
            security: [{ bearerAuth: [] }],
            body: {
                type: 'object',
                properties: {
                    photoIds: {
                        type: 'array',
                        items: { type: 'string' },
                        description: 'Optional photo IDs to classify. If not provided, classifies all unclassified photos',
                    },
                },
            },
        },
    }, async (request, reply) => {
        try {
            const userId = request.user!.userId;
            const { photoIds } = request.body || {};

            // Import classification service
            const { classificationService } = await import('./classification.service.js');

            let classificationResult;

            if (photoIds && photoIds.length > 0) {
                // Classify specific photos
                classificationResult = await classificationService.classifyBatch(photoIds, { sync: true });
            } else {
                // Classify all unclassified photos
                classificationResult = await classificationService.classifyAllUserPhotos(userId, { sync: true });
            }

            // Wait a bit for classifications to complete
            await new Promise(resolve => setTimeout(resolve, 2000));

            // Organize the classified photos
            const organizeStats = await fileOrganizerService.organizeUserPhotos(userId);

            return reply.send({
                success: true,
                message: `Classified and organized photos successfully`,
                data: {
                    classification: classificationResult,
                    organization: organizeStats,
                },
            });
        } catch (error: any) {
            return reply.status(error.statusCode || 500).send({
                success: false,
                message: error.message,
            });
        }
    });
}
