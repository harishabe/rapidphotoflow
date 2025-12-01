import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import { uploadService } from './upload.service.js';
import { authenticate } from '../../shared/middleware/auth.js';
import { Readable, PassThrough } from 'stream';

// Allowed image types
const ALLOWED_MIME_TYPES = [
  'image/jpeg',
  'image/png',
  'image/gif',
  'image/webp',
  'image/avif',
  'image/tiff',
  'image/bmp',
];

const MAX_FILE_SIZE = 50 * 1024 * 1024; // 50MB per file
const MAX_FILES_PER_REQUEST = 1000;

export default async function uploadRoutes(fastify: FastifyInstance) {
  // Register multipart support with streaming
  // IMPORTANT: This must be registered before routes to ensure headers are accessible
  await fastify.register(import('@fastify/multipart'), {
    limits: {
      fileSize: MAX_FILE_SIZE,
      files: MAX_FILES_PER_REQUEST,
      fieldSize: 1024 * 1024, // 1MB for non-file fields
    },
    attachFieldsToBody: false, // Stream mode
  });

  /**
   * @route POST /uploads/single
   * @description Upload a single image
   */
  fastify.post('/single', {
    preHandler: [authenticate], // Authentication runs before multipart processing
    schema: {
      description: 'Upload a single image',
      tags: ['Uploads'],
      security: [{ bearerAuth: [] }],
      consumes: ['multipart/form-data'],
      response: {
        200: {
          type: 'object',
          properties: {
            success: { type: 'boolean' },
            data: {
              type: 'object',
              properties: {
                id: { type: 'string' },
                originalName: { type: 'string' },
                original: { type: 'object' },
                optimized: { type: 'object' },
                thumbnail: { type: 'object' },
                processingTime: { type: 'number' },
              },
            },
          },
        },
      },
    },
  }, async (request: FastifyRequest, reply: FastifyReply) => {
    try {
      const data = await request.file();
      
      if (!data) {
        return reply.status(400).send({
          success: false,
          message: 'No file uploaded',
        });
      }

      // Validate file type
      if (!ALLOWED_MIME_TYPES.includes(data.mimetype)) {
        return reply.status(400).send({
          success: false,
          message: `Invalid file type: ${data.mimetype}. Allowed: ${ALLOWED_MIME_TYPES.join(', ')}`,
        });
      }

      const result = await uploadService.uploadSingle(
        data.file,
        data.filename,
        data.mimetype,
        request.user!.userId
      );

      return reply.send({
        success: true,
        data: result,
      });
    } catch (error: any) {
      request.log.error(error, 'Single upload failed');
      return reply.status(error.statusCode || 500).send({
        success: false,
        message: error.message || 'Upload failed',
      });
    }
  });

  /**
   * @route POST /uploads/batch
   * @description Upload multiple images in a single request (up to 1000)
   * Buffers files to memory for reliable processing
   */
  fastify.post('/batch', {
    preHandler: [authenticate],
    schema: {
      description: 'Upload multiple images (up to 1000 per request)',
      tags: ['Uploads'],
      security: [{ bearerAuth: [] }],
      consumes: ['multipart/form-data'],
      response: {
        200: {
          type: 'object',
          properties: {
            success: { type: 'boolean' },
            data: {
              type: 'object',
              properties: {
                batchId: { type: 'string' },
                totalFiles: { type: 'number' },
                completed: { type: 'number' },
                failed: { type: 'number' },
                processingTimeMs: { type: 'number' },
                results: { type: 'array' },
                errors: { type: 'array' },
              },
            },
          },
        },
      },
    },
  }, async (request: FastifyRequest, reply: FastifyReply) => {
    try {
      const parts = request.parts();
      const files: Array<{ buffer: Buffer; filename: string; mimeType: string }> = [];
      let fileCount = 0;
      let skippedCount = 0;

      // Buffer files from multipart - streams must be consumed immediately
      for await (const part of parts) {
        if (part.type === 'file') {
          fileCount++;
          
          if (fileCount > MAX_FILES_PER_REQUEST) {
            // Drain remaining stream
            part.file.resume();
            skippedCount++;
            continue;
          }

          // Validate file type
          if (!ALLOWED_MIME_TYPES.includes(part.mimetype)) {
            request.log.warn({ filename: part.filename, mimetype: part.mimetype }, 'Skipping invalid file type');
            part.file.resume(); // Drain the stream
            skippedCount++;
            continue;
          }

          // Buffer the file data (streams can only be consumed once)
          const chunks: Buffer[] = [];
          for await (const chunk of part.file) {
            chunks.push(chunk);
          }
          const buffer = Buffer.concat(chunks);

          files.push({
            buffer,
            filename: part.filename,
            mimeType: part.mimetype,
          });
        }
      }

      if (files.length === 0) {
        return reply.status(400).send({
          success: false,
          message: 'No valid files uploaded',
        });
      }

      request.log.info({ fileCount: files.length, skipped: skippedCount }, 'Starting batch upload');

      // Convert buffers back to streams for processing
      const fileStreams = files.map(f => ({
        stream: Readable.from(f.buffer),
        filename: f.filename,
        mimeType: f.mimeType,
        size: f.buffer.length,
      }));

      const result = await uploadService.uploadBatch(fileStreams, request.user!.userId);

      return reply.send({
        success: true,
        data: result,
      });
    } catch (error: any) {
      request.log.error(error, 'Batch upload failed');
      return reply.status(error.statusCode || 500).send({
        success: false,
        message: error.message || 'Batch upload failed',
      });
    }
  });

  /**
   * @route POST /uploads/stream
   * @description Stream upload with real-time progress (for very large batches)
   */
  fastify.post('/stream', {
    preHandler: [authenticate],
    schema: {
      description: 'Stream upload with progress tracking',
      tags: ['Uploads'],
      security: [{ bearerAuth: [] }],
    },
  }, async (request: FastifyRequest, reply: FastifyReply) => {
    try {
      const batchId = await uploadService.startStreamingBatch(request.user!.userId);
      const parts = request.parts();
      let fileCount = 0;
      const processingPromises: Promise<void>[] = [];

      // Process files as they stream in
      for await (const part of parts) {
        if (part.type === 'file') {
          fileCount++;

          if (!ALLOWED_MIME_TYPES.includes(part.mimetype)) {
            part.file.resume();
            continue;
          }

          // Buffer each file and queue for processing
          const chunks: Buffer[] = [];
          for await (const chunk of part.file) {
            chunks.push(chunk);
          }
          const buffer = Buffer.concat(chunks);
          const stream = Readable.from(buffer);

          // Queue for processing (non-blocking)
          processingPromises.push(
            uploadService.queueFile(batchId, stream, part.filename, part.mimetype)
              .catch((err) => request.log.error(err, 'File processing failed'))
          );
        }
      }

      // Wait for all files to be processed
      await Promise.all(processingPromises);

      const result = await uploadService.finalizeBatch(batchId, fileCount);

      return reply.send({
        success: true,
        data: result,
      });
    } catch (error: any) {
      request.log.error(error, 'Stream upload failed');
      return reply.status(error.statusCode || 500).send({
        success: false,
        message: error.message || 'Stream upload failed',
      });
    }
  });

  /**
   * @route GET /uploads/status/:batchId
   * @description Get batch upload status
   */
  fastify.get<{ Params: { batchId: string } }>('/status/:batchId', {
    preHandler: [authenticate],
    schema: {
      description: 'Get batch upload status',
      tags: ['Uploads'],
      security: [{ bearerAuth: [] }],
      params: {
        type: 'object',
        properties: {
          batchId: { type: 'string' },
        },
      },
    },
  }, async (request, reply) => {
    try {
      const status = uploadService.getBatchStatus(request.params.batchId);
      
      if (!status) {
        return reply.status(404).send({
          success: false,
          message: 'Batch not found',
        });
      }

      return reply.send({
        success: true,
        data: status,
      });
    } catch (error: any) {
      return reply.status(500).send({
        success: false,
        message: error.message,
      });
    }
  });

  /**
   * @route GET /uploads/stats
   * @description Get upload queue statistics
   */
  fastify.get('/stats', {
    preHandler: [authenticate],
    schema: {
      description: 'Get upload queue statistics',
      tags: ['Uploads'],
      security: [{ bearerAuth: [] }],
    },
  }, async (request, reply) => {
    try {
      const stats = uploadService.getQueueStats();
      return reply.send({
        success: true,
        data: stats,
      });
    } catch (error: any) {
      return reply.status(500).send({
        success: false,
        message: error.message,
      });
    }
  });

  /**
   * @route GET /uploads/:id
   * @description Get upload details
   */
  fastify.get<{ Params: { id: string } }>('/:id', {
    preHandler: [authenticate],
    schema: {
      description: 'Get upload details',
      tags: ['Uploads'],
      security: [{ bearerAuth: [] }],
    },
  }, async (request, reply) => {
    try {
      const upload = await uploadService.getUpload(request.params.id);
      
      if (!upload) {
        return reply.status(404).send({
          success: false,
          message: 'Upload not found',
        });
      }

      return reply.send({
        success: true,
        data: upload,
      });
    } catch (error: any) {
      return reply.status(500).send({
        success: false,
        message: error.message,
      });
    }
  });

  /**
   * @route DELETE /uploads/:id
   * @description Delete an uploaded image
   */
  fastify.delete<{ Params: { id: string } }>('/:id', {
    preHandler: [authenticate],
    schema: {
      description: 'Delete uploaded image',
      tags: ['Uploads'],
      security: [{ bearerAuth: [] }],
    },
  }, async (request, reply) => {
    try {
      await uploadService.deleteUpload(request.params.id, request.user!.userId);
      
      return reply.send({
        success: true,
        message: 'Upload deleted successfully',
      });
    } catch (error: any) {
      return reply.status(error.statusCode || 500).send({
        success: false,
        message: error.message,
      });
    }
  });
}
