import { Queue, Worker, Job, QueueEvents } from 'bullmq';
import { Redis } from 'ioredis';
import { EventEmitter } from 'events';
import fs from 'fs';
import path from 'path';
import { classifyImage, ClassifyImageOptions } from '../ai/openai-vision.service.js';
import { Classification, ClassificationResult, EventCategory } from '../classification.model.js';
import { Photo } from '../../photos/model/photo.model.js';

// Queue name
const QUEUE_NAME = 'image-classification';

// Job types
export interface ClassificationJobData {
  photoId: string;
  imageUrl: string;
  model?: 'gpt-4o' | 'gpt-4o-mini' | 'gpt-4-turbo';
  priority?: number;
}

export interface ClassificationJobResult {
  photoId: string;
  classificationId: string;
  result: ClassificationResult;
  processingTimeMs: number;
}

// Redis connection - DISABLED BY DEFAULT
let redisConnection: Redis | null = null;
let redisInitialized = false;

function getRedisConnection(): Redis | null {
  // Redis is DISABLED by default
  // To enable: Set ENABLE_REDIS=true AND REDIS_URL in your .env
  const redisEnabled = process.env.ENABLE_REDIS === 'true';

  if (!redisEnabled) {
    if (!redisInitialized) {
      console.log('💡 Redis disabled by default - Classification will be synchronous');
      console.log('   To enable: Set ENABLE_REDIS=true in .env');
      redisInitialized = true;
    }
    return null;
  }

  if (!process.env.REDIS_URL) {
    if (!redisInitialized) {
      console.log('⚠️ ENABLE_REDIS=true but REDIS_URL not set');
      redisInitialized = true;
    }
    return null;
  }

  // Only create connection if explicitly enabled
  if (!redisConnection && !redisInitialized) {
    redisInitialized = true;
    try {
      const redisUrl = process.env.REDIS_URL;
      redisConnection = new Redis(redisUrl, {
        maxRetriesPerRequest: null, // Required for BullMQ
        enableReadyCheck: false,
        connectTimeout: 3000,
        retryStrategy() {
          // Never retry
          return null;
        },
      });

      // Completely suppress error events
      redisConnection.on('error', () => { });
      redisConnection.on('close', () => { });
      redisConnection.on('end', () => { });

      redisConnection.on('connect', () => {
        console.log('✅ Connected to Redis - Async queue enabled');
      });

    } catch (error) {
      return null;
    }
  }
  return redisConnection;
}

// Queue instance
let classificationQueue: Queue<ClassificationJobData, ClassificationJobResult> | null = null;

export function getClassificationQueue(): Queue<ClassificationJobData, ClassificationJobResult> | null {
  if (!classificationQueue) {
    const connection = getRedisConnection();
    if (!connection) {
      console.warn('⚠️ Redis not available - Queue disabled');
      return null;
    }

    classificationQueue = new Queue(QUEUE_NAME, {
      connection,
      defaultJobOptions: {
        attempts: 3,
        backoff: {
          type: 'exponential',
          delay: 5000, // 5 seconds initial delay
        },
        removeOnComplete: {
          age: 3600, // Keep completed jobs for 1 hour
          count: 1000, // Keep last 1000 completed jobs
        },
        removeOnFail: {
          age: 86400, // Keep failed jobs for 24 hours
        },
      },
    });
  }
  return classificationQueue;
}

// Queue events emitter
export const classificationEvents = new EventEmitter();
classificationEvents.setMaxListeners(100);

// Worker instance
let classificationWorker: Worker<ClassificationJobData, ClassificationJobResult> | null = null;

/**
 * Start the classification worker
 */
export function startClassificationWorker(): Worker<ClassificationJobData, ClassificationJobResult> | null {
  if (classificationWorker) {
    return classificationWorker;
  }

  const connection = getRedisConnection();
  if (!connection) {
    console.warn('⚠️ Redis not available - Worker disabled');
    return null;
  }

  const concurrency = parseInt(process.env.CLASSIFICATION_CONCURRENCY || '3');

  classificationWorker = new Worker<ClassificationJobData, ClassificationJobResult>(
    QUEUE_NAME,
    async (job: Job<ClassificationJobData, ClassificationJobResult>) => {
      const { photoId, imageUrl, model = 'gpt-4o' } = job.data;
      const startTime = Date.now();

      console.log(`🔍 Processing classification job ${job.id} for photo ${photoId}`);

      try {
        // Update classification status to processing
        let classification = await Classification.findOne({ where: { photoId } });

        if (!classification) {
          // Create classification record if not exists
          classification = await Classification.create({
            photoId,
            aiModel: model,
            status: 'processing',
            retryCount: job.attemptsMade,
          });
        } else {
          await classification.update({
            status: 'processing',
            retryCount: job.attemptsMade,
          });
        }

        // Try to read image as base64 for local development
        const imageBase64 = await readImageAsBase64(imageUrl);

        // Call OpenAI Vision API
        const result = await classifyImage({
          imageUrl: imageBase64 ? undefined : imageUrl,
          imageBase64: imageBase64 || undefined,
          model,
        });

        const processingTimeMs = Date.now() - startTime;

        // Update classification with results
        await classification.update({
          status: 'completed',
          category: result.category,
          confidence: result.confidence,
          tags: result.tags,
          description: result.description,
          objects: result.objects,
          colors: result.colors,
          mood: result.mood,
          processingTimeMs,
          rawResponse: result.rawResponse,
          error: undefined,
        });

        // Update photo with classification
        await Photo.update(
          {
            metadata: {
              ...(await Photo.findByPk(photoId))?.metadata,
              classification: {
                category: result.category,
                confidence: result.confidence,
                tags: result.tags,
                classifiedAt: new Date().toISOString(),
              },
            },
          },
          { where: { id: photoId } }
        );

        console.log(`✅ Classification completed for photo ${photoId}: ${result.category} (${(result.confidence * 100).toFixed(1)}%)`);

        // Emit completion event
        classificationEvents.emit('completed', {
          photoId,
          classificationId: classification.id,
          result,
          processingTimeMs,
        });

        return {
          photoId,
          classificationId: classification.id,
          result,
          processingTimeMs,
        };

      } catch (error: any) {
        const processingTimeMs = Date.now() - startTime;
        console.error(`❌ Classification failed for photo ${photoId}:`, error.message);

        // Update classification with error
        const classification = await Classification.findOne({ where: { photoId } });
        if (classification) {
          await classification.update({
            status: 'failed',
            error: error.message,
            processingTimeMs,
            retryCount: job.attemptsMade,
          });
        }

        // Emit failure event
        classificationEvents.emit('failed', {
          photoId,
          error: error.message,
          attemptsMade: job.attemptsMade,
        });

        throw error; // Re-throw for retry mechanism
      }
    },
    {
      connection,
      concurrency,
      limiter: {
        max: 10, // Max 10 jobs per minute (rate limiting for API)
        duration: 60000,
      },
    }
  );

  // Worker event handlers
  classificationWorker.on('completed', (job, result) => {
    console.log(`📋 Job ${job.id} completed:`, result.result.category);
  });

  classificationWorker.on('failed', (job, err) => {
    console.error(`📋 Job ${job?.id} failed:`, err.message);
  });

  classificationWorker.on('error', (err) => {
    console.error('Worker error:', err);
  });

  console.log(`🚀 Classification worker started with concurrency: ${concurrency}`);

  return classificationWorker;
}

/**
 * Add a single photo to classification queue
 */
export async function queueClassification(
  photoId: string,
  imageUrl: string,
  options: {
    model?: 'gpt-4o' | 'gpt-4o-mini' | 'gpt-4-turbo';
    priority?: number;
  } = {}
): Promise<Job<ClassificationJobData, ClassificationJobResult> | null> {
  const queue = getClassificationQueue();

  // If queue is not available (Redis disabled), return null
  if (!queue) {
    return null;
  }

  // Create pending classification record
  await Classification.findOrCreate({
    where: { photoId },
    defaults: {
      photoId,
      aiModel: options.model || 'gpt-4o',
      status: 'pending',
      retryCount: 0,
    },
  });

  const job = await queue.add(
    'classify',
    {
      photoId,
      imageUrl,
      model: options.model || 'gpt-4o',
      priority: options.priority || 0,
    },
    {
      priority: options.priority || 0,
      jobId: `classify-${photoId}`, // Prevent duplicate jobs
    }
  );

  console.log(`📤 Queued classification for photo ${photoId}, job ID: ${job.id}`);

  return job;
}

/**
 * Add multiple photos to classification queue
 */
export async function queueBatchClassification(
  photos: Array<{ id: string; imageUrl: string }>,
  options: {
    model?: 'gpt-4o' | 'gpt-4o-mini' | 'gpt-4-turbo';
    priority?: number;
  } = {}
): Promise<Job<ClassificationJobData, ClassificationJobResult>[] | null> {
  const queue = getClassificationQueue();

  // If queue is not available, return null
  if (!queue) {
    return null;
  }

  const jobs: Job<ClassificationJobData, ClassificationJobResult>[] = [];

  for (const photo of photos) {
    try {
      const job = await queueClassification(photo.id, photo.imageUrl, options);
      if (job) {
        jobs.push(job);
      }
    } catch (error: any) {
      console.error(`Failed to queue photo ${photo.id}:`, error.message);
    }
  }

  console.log(`📤 Queued ${jobs.length}/${photos.length} photos for classification`);

  return jobs;
}

/**
 * Get queue statistics
 */
export async function getQueueStats(): Promise<{
  waiting: number;
  active: number;
  completed: number;
  failed: number;
  delayed: number;
  paused: boolean;
}> {
  const queue = getClassificationQueue();

  if (!queue) {
    return { waiting: 0, active: 0, completed: 0, failed: 0, delayed: 0, paused: false };
  }

  const [waiting, active, completed, failed, delayed, paused] = await Promise.all([
    queue.getWaitingCount(),
    queue.getActiveCount(),
    queue.getCompletedCount(),
    queue.getFailedCount(),
    queue.getDelayedCount(),
    queue.isPaused(),
  ]);

  return { waiting, active, completed, failed, delayed, paused };
}

/**
 * Pause the queue
 */
export async function pauseQueue(): Promise<void> {
  const queue = getClassificationQueue();
  if (queue) {
    await queue.pause();
    console.log('⏸️ Classification queue paused');
  }
}

/**
 * Resume the queue
 */
export async function resumeQueue(): Promise<void> {
  const queue = getClassificationQueue();
  if (queue) {
    await queue.resume();
    console.log('▶️ Classification queue resumed');
  }
}

/**
 * Clean old jobs
 */
export async function cleanQueue(grace: number = 3600000): Promise<void> {
  const queue = getClassificationQueue();
  if (queue) {
    await queue.clean(grace, 1000, 'completed');
    await queue.clean(grace * 24, 1000, 'failed');
    console.log('🧹 Classification queue cleaned');
  }
}

/**
 * Shutdown worker and queue gracefully
 */
export async function shutdownClassificationQueue(): Promise<void> {
  if (classificationWorker) {
    await classificationWorker.close();
    classificationWorker = null;
  }
  if (classificationQueue) {
    await classificationQueue.close();
    classificationQueue = null;
  }
  if (redisConnection) {
    await redisConnection.quit();
    redisConnection = null;
  }
  console.log('🛑 Classification queue shutdown complete');
}

/**
 * Read image file as base64 string
 */
async function readImageAsBase64(imageUrl: string): Promise<string | null> {
  try {
    // Extract relative path from URL if needed
    let relativePath = imageUrl;
    if (imageUrl.startsWith('http')) {
      const urlObj = new URL(imageUrl);
      relativePath = urlObj.pathname;
    }

    // Remove leading slash if present
    if (relativePath.startsWith('/')) {
      relativePath = relativePath.substring(1);
    }

    // Construct absolute path (assuming uploads directory is in project root)
    const uploadDir = process.env.UPLOAD_PATH || 'uploads';

    let absolutePath = path.resolve(process.cwd(), relativePath);

    if (!fs.existsSync(absolutePath)) {
      absolutePath = path.resolve(process.cwd(), uploadDir, relativePath);

      if (!fs.existsSync(absolutePath) && relativePath.startsWith('uploads/')) {
        const strippedPath = relativePath.replace(/^uploads\//, '');
        absolutePath = path.resolve(process.cwd(), uploadDir, strippedPath);
      }
    }

    // Check if file exists
    if (!fs.existsSync(absolutePath)) {
      return null;
    }

    // Read file
    const buffer = await fs.promises.readFile(absolutePath);
    return buffer.toString('base64');
  } catch (error) {
    console.error('Error reading image file:', error);
    return null;
  }
}

