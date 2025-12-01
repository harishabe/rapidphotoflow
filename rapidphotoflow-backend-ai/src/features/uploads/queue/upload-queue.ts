import { EventEmitter } from 'events';
import { v4 as uuid } from 'uuid';
import pLimit from 'p-limit';
import { ImageProcessor, ProcessedImage } from '../processors/image-processor.js';
import { Readable } from 'stream';

export interface QueuedUpload {
  id: string;
  filename: string;
  mimeType: string;
  size: number;
  stream: Readable;
  status: 'queued' | 'processing' | 'completed' | 'failed';
  result?: ProcessedImage;
  error?: string;
  queuedAt: Date;
  startedAt?: Date;
  completedAt?: Date;
}

export interface BatchUploadResult {
  batchId: string;
  totalFiles: number;
  completed: number;
  failed: number;
  results: ProcessedImage[];
  errors: Array<{ filename: string; error: string }>;
  startTime: Date;
  endTime?: Date;
  processingTimeMs?: number;
}

export interface QueueStats {
  queued: number;
  processing: number;
  completed: number;
  failed: number;
  totalProcessed: number;
  avgProcessingTime: number;
  throughput: number; // images per second
}

export class UploadQueue extends EventEmitter {
  private processor: ImageProcessor;
  private concurrencyLimit: ReturnType<typeof pLimit>;
  private queue: Map<string, QueuedUpload> = new Map();
  private batches: Map<string, BatchUploadResult> = new Map();
  private stats: QueueStats = {
    queued: 0,
    processing: 0,
    completed: 0,
    failed: 0,
    totalProcessed: 0,
    avgProcessingTime: 0,
    throughput: 0,
  };
  private processingTimes: number[] = [];
  private maxConcurrency: number;
  private isPaused: boolean = false;

  constructor(processor: ImageProcessor, maxConcurrency: number = 10) {
    super();
    this.processor = processor;
    this.maxConcurrency = maxConcurrency;
    this.concurrencyLimit = pLimit(maxConcurrency);
    
    // Set max listeners for large batches
    this.setMaxListeners(1000);
  }

  /**
   * Add a single file to the queue
   */
  async addToQueue(
    stream: Readable,
    filename: string,
    mimeType: string,
    size: number,
    userId: string,
    batchId?: string
  ): Promise<string> {
    const id = uuid();
    
    const queuedUpload: QueuedUpload = {
      id,
      filename,
      mimeType,
      size,
      stream,
      status: 'queued',
      queuedAt: new Date(),
    };

    this.queue.set(id, queuedUpload);
    this.stats.queued++;
    this.emit('queued', { id, filename, batchId });

    // Process with concurrency limit
    this.concurrencyLimit(async () => {
      if (this.isPaused) {
        await this.waitForResume();
      }
      await this.processUpload(queuedUpload, batchId, userId);
    });

    return id;
  }

  /**
   * Process a batch of uploads with controlled concurrency
   */
  async processBatch(
    files: Array<{ stream: Readable; filename: string; mimeType: string; size: number }>,
    userId: string
  ): Promise<BatchUploadResult> {
    const batchId = uuid();
    const startTime = new Date();

    const batchResult: BatchUploadResult = {
      batchId,
      totalFiles: files.length,
      completed: 0,
      failed: 0,
      results: [],
      errors: [],
      startTime,
    };

    this.batches.set(batchId, batchResult);
    this.emit('batch:start', { batchId, totalFiles: files.length });

    // Add all files to queue
    const uploadPromises = files.map(async (file, index) => {
      // Add small delay between queuing to prevent overwhelming
      if (index > 0 && index % 100 === 0) {
        await new Promise(resolve => setTimeout(resolve, 10));
      }
      
      return this.addToQueue(file.stream, file.filename, file.mimeType, file.size, userId, batchId);
    });

    const uploadIds = await Promise.all(uploadPromises);

    // Wait for all uploads in batch to complete
    await this.waitForBatchCompletion(batchId, uploadIds);

    batchResult.endTime = new Date();
    batchResult.processingTimeMs = batchResult.endTime.getTime() - startTime.getTime();

    this.emit('batch:complete', batchResult);
    return batchResult;
  }

  /**
   * Process a single upload
   */
  private async processUpload(upload: QueuedUpload, batchId?: string, userId?: string): Promise<void> {
    const batch = batchId ? this.batches.get(batchId) : undefined;

    if (!userId) {
      upload.status = 'failed';
      upload.error = 'User ID is required for upload';
      upload.completedAt = new Date();
      this.stats.queued--;
      this.stats.failed++;
      if (batch) {
        batch.failed++;
        batch.errors.push({ filename: upload.filename, error: 'User ID is required' });
      }
      return;
    }

    try {
      upload.status = 'processing';
      upload.startedAt = new Date();
      this.stats.queued--;
      this.stats.processing++;
      
      this.emit('processing', { id: upload.id, filename: upload.filename, batchId });

      // Process the image with user-based storage path
      const result = await this.processor.processSingleImage(
        upload.stream,
        upload.id,
        upload.filename,
        userId
      );

      upload.status = 'completed';
      upload.result = result;
      upload.completedAt = new Date();
      
      this.stats.processing--;
      this.stats.completed++;
      this.stats.totalProcessed++;
      
      // Track processing time
      this.processingTimes.push(result.processingTime);
      if (this.processingTimes.length > 1000) {
        this.processingTimes.shift();
      }
      this.updateStats();

      if (batch) {
        batch.completed++;
        batch.results.push(result);
      }

      this.emit('completed', { id: upload.id, filename: upload.filename, result, batchId });

    } catch (error: any) {
      upload.status = 'failed';
      upload.error = error.message;
      upload.completedAt = new Date();
      
      this.stats.processing--;
      this.stats.failed++;

      if (batch) {
        batch.failed++;
        batch.errors.push({ filename: upload.filename, error: error.message });
      }

      this.emit('failed', { id: upload.id, filename: upload.filename, error: error.message, batchId });
    } finally {
      // Clean up queue entry after some time
      setTimeout(() => {
        this.queue.delete(upload.id);
      }, 60000); // Keep for 1 minute for status queries
    }
  }

  /**
   * Wait for batch completion
   */
  private async waitForBatchCompletion(batchId: string, uploadIds: string[]): Promise<void> {
    return new Promise((resolve) => {
      const checkCompletion = () => {
        const batch = this.batches.get(batchId);
        if (batch && (batch.completed + batch.failed) >= batch.totalFiles) {
          resolve();
        }
      };

      // Check on each completion event
      const onComplete = (data: { batchId?: string }) => {
        if (data.batchId === batchId) {
          checkCompletion();
        }
      };

      this.on('completed', onComplete);
      this.on('failed', onComplete);

      // Also set a timeout to prevent hanging
      const timeout = setTimeout(() => {
        this.off('completed', onComplete);
        this.off('failed', onComplete);
        resolve();
      }, 3600000); // 1 hour max

      // Clear timeout when resolved normally
      const originalResolve = resolve;
      const wrappedResolve = () => {
        clearTimeout(timeout);
        this.off('completed', onComplete);
        this.off('failed', onComplete);
        originalResolve();
      };

      // Initial check
      checkCompletion();
    });
  }

  /**
   * Pause processing
   */
  pause(): void {
    this.isPaused = true;
    this.emit('paused');
  }

  /**
   * Resume processing
   */
  resume(): void {
    this.isPaused = false;
    this.emit('resumed');
  }

  /**
   * Wait for resume if paused
   */
  private waitForResume(): Promise<void> {
    return new Promise((resolve) => {
      if (!this.isPaused) {
        resolve();
        return;
      }
      this.once('resumed', resolve);
    });
  }

  /**
   * Get upload status
   */
  getUploadStatus(id: string): QueuedUpload | undefined {
    return this.queue.get(id);
  }

  /**
   * Get batch status
   */
  getBatchStatus(batchId: string): BatchUploadResult | undefined {
    return this.batches.get(batchId);
  }

  /**
   * Get queue statistics
   */
  getStats(): QueueStats {
    return { ...this.stats };
  }

  /**
   * Update statistics
   */
  private updateStats(): void {
    if (this.processingTimes.length > 0) {
      const sum = this.processingTimes.reduce((a, b) => a + b, 0);
      this.stats.avgProcessingTime = sum / this.processingTimes.length;
      this.stats.throughput = 1000 / this.stats.avgProcessingTime * this.maxConcurrency;
    }
  }

  /**
   * Clear completed entries
   */
  clearCompleted(): void {
    for (const [id, upload] of this.queue) {
      if (upload.status === 'completed' || upload.status === 'failed') {
        this.queue.delete(id);
      }
    }
  }

  /**
   * Get current queue size
   */
  get queueSize(): number {
    return this.queue.size;
  }

  /**
   * Get pending count
   */
  get pendingCount(): number {
    return this.concurrencyLimit.pendingCount;
  }

  /**
   * Get active count
   */
  get activeCount(): number {
    return this.concurrencyLimit.activeCount;
  }
}

