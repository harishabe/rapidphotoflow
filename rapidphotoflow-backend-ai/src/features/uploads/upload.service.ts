import { Readable } from 'stream';
import { cpus } from 'os';
import { v4 as uuid } from 'uuid';
import { ImageProcessor, ProcessedImage } from './processors/image-processor.js';
import { UploadQueue, BatchUploadResult, QueueStats } from './queue/upload-queue.js';
import { getStorage, StorageProvider } from './storage/index.js';
import { Photo } from '../photos/model/photo.model.js';
import { NotFoundError, ForbiddenError } from '../../shared/middleware/error-handler.js';

export interface UploadRecord {
  id: string;
  userId: string;
  filename: string;
  mimeType: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  original?: {
    key: string;
    url: string;
    size: number;
    width: number;
    height: number;
  };
  optimized?: {
    key: string;
    url: string;
    size: number;
    width: number;
    height: number;
  };
  thumbnail?: {
    key: string;
    url: string;
    size: number;
  };
  metadata?: Record<string, any>;
  createdAt: Date;
  completedAt?: Date;
}

export class UploadService {
  private storage: StorageProvider;
  private processor: ImageProcessor;
  private queue: UploadQueue;
  private streamingBatches: Map<string, {
    userId: string;
    startTime: Date;
    files: string[];
    results: ProcessedImage[];
    errors: Array<{ filename: string; error: string }>;
  }> = new Map();

  constructor() {
    this.storage = getStorage();
    this.processor = new ImageProcessor(this.storage, {
      generateThumbnail: true,
      thumbnailSize: 200,
      generateOptimized: true,
      optimizedMaxWidth: 1920,
      optimizedMaxHeight: 1080,
      optimizedQuality: 85,
      preserveOriginal: true,
    });
    
    // Initialize queue with concurrency based on CPU cores
    const concurrency = Math.max(4, Math.min(16, cpus().length * 2));
    this.queue = new UploadQueue(this.processor, concurrency);

    // Set up queue event listeners for logging
    this.setupQueueListeners();
  }

  private setupQueueListeners(): void {
    this.queue.on('processing', ({ id, filename }) => {
      console.log(`📸 Processing: ${filename} (${id})`);
    });

    this.queue.on('completed', ({ id, filename, result }) => {
      console.log(`✅ Completed: ${filename} in ${result.processingTime}ms`);
    });

    this.queue.on('failed', ({ id, filename, error }) => {
      console.error(`❌ Failed: ${filename} - ${error}`);
    });

    this.queue.on('batch:start', ({ batchId, totalFiles }) => {
      console.log(`🚀 Batch started: ${batchId} with ${totalFiles} files`);
    });

    this.queue.on('batch:complete', (result: BatchUploadResult) => {
      console.log(`🏁 Batch completed: ${result.batchId}`);
      console.log(`   Total: ${result.totalFiles}, Success: ${result.completed}, Failed: ${result.failed}`);
      console.log(`   Time: ${result.processingTimeMs}ms`);
    });
  }

  /**
   * Upload a single image
   */
  async uploadSingle(
    stream: Readable,
    filename: string,
    mimeType: string,
    userId: string
  ): Promise<ProcessedImage> {
    if (!userId) {
      throw new Error('User ID is required for upload');
    }

    const imageId = uuid();
    
    // Process the image with user-based storage path
    const result = await this.processor.processSingleImage(stream, imageId, filename, userId);

    // Save to database
    await this.saveToDatabase(result, userId);

    return result;
  }

  /**
   * Upload batch of images
   */
  async uploadBatch(
    files: Array<{ stream: Readable; filename: string; mimeType: string; size: number }>,
    userId: string
  ): Promise<BatchUploadResult> {
    if (!userId) {
      throw new Error('User ID is required for batch upload');
    }

    // Process batch with user-based storage paths
    const result = await this.queue.processBatch(files, userId);

    // Save successful uploads to database
    for (const processed of result.results) {
      await this.saveToDatabase(processed, userId);
    }

    return result;
  }

  /**
   * Start a streaming batch upload
   */
  async startStreamingBatch(userId: string): Promise<string> {
    const batchId = uuid();
    
    this.streamingBatches.set(batchId, {
      userId,
      startTime: new Date(),
      files: [],
      results: [],
      errors: [],
    });

    return batchId;
  }

  /**
   * Queue a file for processing in a streaming batch
   */
  async queueFile(
    batchId: string,
    stream: Readable,
    filename: string,
    mimeType: string
  ): Promise<void> {
    const batch = this.streamingBatches.get(batchId);
    if (!batch) {
      throw new Error('Batch not found');
    }

    if (!batch.userId) {
      throw new Error('User ID is required for batch upload');
    }

    const imageId = uuid();
    batch.files.push(imageId);

    try {
      // Process with user-based storage path
      const result = await this.processor.processSingleImage(stream, imageId, filename, batch.userId);
      batch.results.push(result);
      await this.saveToDatabase(result, batch.userId);
    } catch (error: any) {
      batch.errors.push({ filename, error: error.message });
    }
  }

  /**
   * Finalize a streaming batch
   */
  async finalizeBatch(batchId: string, expectedCount: number): Promise<BatchUploadResult> {
    const batch = this.streamingBatches.get(batchId);
    if (!batch) {
      throw new Error('Batch not found');
    }

    // Wait for all files to be processed
    const maxWaitTime = 3600000; // 1 hour
    const startWait = Date.now();
    
    while (batch.results.length + batch.errors.length < expectedCount) {
      if (Date.now() - startWait > maxWaitTime) {
        break;
      }
      await new Promise(resolve => setTimeout(resolve, 100));
    }

    const endTime = new Date();
    const result: BatchUploadResult = {
      batchId,
      totalFiles: expectedCount,
      completed: batch.results.length,
      failed: batch.errors.length,
      results: batch.results,
      errors: batch.errors,
      startTime: batch.startTime,
      endTime,
      processingTimeMs: endTime.getTime() - batch.startTime.getTime(),
    };

    // Clean up
    this.streamingBatches.delete(batchId);

    return result;
  }

  /**
   * Get batch status
   */
  getBatchStatus(batchId: string): BatchUploadResult | undefined {
    // Check queue first
    const queueStatus = this.queue.getBatchStatus(batchId);
    if (queueStatus) {
      return queueStatus;
    }

    // Check streaming batches
    const streamingBatch = this.streamingBatches.get(batchId);
    if (streamingBatch) {
      return {
        batchId,
        totalFiles: streamingBatch.files.length,
        completed: streamingBatch.results.length,
        failed: streamingBatch.errors.length,
        results: streamingBatch.results,
        errors: streamingBatch.errors,
        startTime: streamingBatch.startTime,
      };
    }

    return undefined;
  }

  /**
   * Get queue statistics
   */
  getQueueStats(): QueueStats & { 
    queueSize: number; 
    activeCount: number; 
    pendingCount: number;
  } {
    return {
      ...this.queue.getStats(),
      queueSize: this.queue.queueSize,
      activeCount: this.queue.activeCount,
      pendingCount: this.queue.pendingCount,
    };
  }

  /**
   * Get upload by ID
   */
  async getUpload(id: string): Promise<Photo | null> {
    return Photo.findByPk(id);
  }

  /**
   * Delete upload
   */
  async deleteUpload(id: string, userId: string): Promise<void> {
    const photo = await Photo.findByPk(id);
    
    if (!photo) {
      throw NotFoundError('Upload not found');
    }

    // Check ownership (unless admin)
    if (photo.uploadedBy !== userId) {
      throw ForbiddenError('Not authorized to delete this upload');
    }

    // Delete files from storage
    if (photo.originalUrl) {
      const key = this.extractKeyFromUrl(photo.originalUrl);
      await this.storage.delete(key);
    }

    // Delete from database
    await photo.destroy();
  }

  /**
   * Save processed image to database
   * CRITICAL: Always associate photo with the authenticated user's ID
   */
  private async saveToDatabase(result: ProcessedImage, userId: string): Promise<Photo> {
    if (!userId) {
      throw new Error('User ID is required to save photo');
    }

    // Ensure photo is always associated with the uploading user
    const photo = await Photo.create({
      id: result.id,
      filename: result.originalName,
      originalName: result.originalName,
      mimeType: result.mimeType,
      originalUrl: result.original?.url || '',
      optimizedUrl: result.optimized?.url,
      thumbnailUrl: result.thumbnail?.url,
      size: result.original?.size || 0,
      width: result.metadata.width,
      height: result.metadata.height,
      status: 'completed',
      uploadedBy: userId, // CRITICAL: Always use the authenticated user's ID
      metadata: {
        format: result.metadata.format,
        space: result.metadata.space,
        channels: result.metadata.channels,
        hasAlpha: result.metadata.hasAlpha,
        processingTime: result.processingTime,
      },
    });

    // Double-check: verify the photo was saved with the correct userId
    if (photo.uploadedBy !== userId) {
      throw new Error('Security violation: Photo was not associated with the correct user');
    }

    // Automatically classify and organize after upload (async, don't block)
    this.autoClassifyAndOrganize(photo.id, result.original?.url || '').catch((error) => {
      console.error(`Failed to auto-classify photo ${photo.id}:`, error);
    });

    return photo;
  }

  /**
   * Automatically classify photo using CLIP and organize into folder
   */
  private async autoClassifyAndOrganize(photoId: string, imageUrl: string): Promise<void> {
    try {
      // Import CLIP service and file organizer
      const { clipClassificationService } = await import('../classification/ai/clip-classification.service.js');
      const { fileOrganizerService } = await import('../classification/file-organizer.service.js');
      const { Classification } = await import('../classification/classification.model.js');
      const pathModule = await import('path');
      const fs = await import('fs/promises');
      const path = pathModule.default;

      // Get photo to find file path
      const photo = await Photo.findByPk(photoId);
      if (!photo) {
        console.error(`Photo ${photoId} not found for classification`);
        return;
      }

      // Build absolute file path from URL
      // Handle both relative and absolute paths
      let absolutePath: string;
      if (imageUrl.startsWith('http://') || imageUrl.startsWith('https://')) {
        // If it's a full URL, extract the path
        const urlObj = new URL(imageUrl);
        const relativePath = urlObj.pathname.replace(/^\//, '');
        absolutePath = path.resolve(relativePath);
      } else {
        const relativePath = imageUrl.replace(/^\//, '');
        absolutePath = path.resolve(relativePath);
      }

      // Check if file exists
      try {
        await fs.access(absolutePath);
        console.log(`✅ File found at ${absolutePath}`);
      } catch {
        console.error(`❌ File not found at ${absolutePath}`);
        console.error(`   Original URL: ${imageUrl}`);
        console.error(`   Photo originalUrl: ${photo.originalUrl}`);
        return;
      }

      console.log(`🤖 Auto-classifying photo ${photoId} with CLIP...`);
      console.log(`   File: ${path.basename(absolutePath)}`);

      // Classify using CLIP
      const startTime = Date.now();
      const classificationResult = await clipClassificationService.classifyImage(absolutePath);
      const processingTime = Date.now() - startTime;

      // Save classification to database
      const classification = await Classification.create({
        photoId,
        status: 'completed',
        category: classificationResult.category,
        confidence: classificationResult.confidence,
        tags: classificationResult.tags,
        description: classificationResult.description,
        aiModel: 'clip-vit-base-patch32',
        processingTimeMs: processingTime,
        retryCount: 0,
      });

      console.log(`✅ Classified photo ${photoId} as ${classificationResult.category} (${(classificationResult.confidence * 100).toFixed(1)}% confidence)`);

      // Wait a bit to ensure classification is committed to database
      await new Promise(resolve => setTimeout(resolve, 100));

      // Automatically organize photo into category folder
      try {
        // Use the classification we just created to organize directly
        const userId = photo.uploadedBy;
        const category = classificationResult.category;
        
        // Build paths - use the same UPLOAD_BASE_PATH as file organizer
        const UPLOAD_BASE_PATH = process.env.UPLOAD_PATH || 'uploads';
        const userUploadPath = path.join(UPLOAD_BASE_PATH, 'users', userId);
        const categoryPath = path.join(userUploadPath, category);

        console.log(`📁 Creating folder structure:`);
        console.log(`   Base: ${UPLOAD_BASE_PATH}`);
        console.log(`   User: ${userUploadPath}`);
        console.log(`   Category: ${categoryPath}`);

        // Create category folder if it doesn't exist
        await fs.mkdir(categoryPath, { recursive: true });
        console.log(`✅ Category folder created/verified: ${categoryPath}`);

        // Use the absolutePath we already resolved (from the imageUrl parameter)
        // This is the actual file location
        const currentAbsolutePath = absolutePath;

        // Verify file still exists before moving
        try {
          await fs.access(currentAbsolutePath);
        } catch {
          console.error(`❌ File not found at ${currentAbsolutePath} (may have been moved already)`);
          return;
        }

        // Build new path
        const filename = path.basename(currentAbsolutePath);
        const newAbsolutePath = path.join(categoryPath, filename);

        console.log(`📦 Moving file:`);
        console.log(`   From: ${currentAbsolutePath}`);
        console.log(`   To: ${newAbsolutePath}`);

        // Check if already in correct location
        if (currentAbsolutePath !== newAbsolutePath) {
          // Move the file
          await fs.rename(currentAbsolutePath, newAbsolutePath);
          console.log(`✅ File moved successfully`);

          // Update photo URLs in database - relative to upload root
          // Static server serves from upload root with prefix /uploads/
          const UPLOAD_BASE_PATH = process.env.UPLOAD_PATH || 'uploads';
          const uploadRoot = path.isAbsolute(UPLOAD_BASE_PATH) 
            ? UPLOAD_BASE_PATH 
            : path.resolve(process.cwd(), UPLOAD_BASE_PATH);
          
          const pathRelativeToUploadRoot = path.relative(uploadRoot, newAbsolutePath).replace(/\\/g, '/');
          const dbPath = `/${pathRelativeToUploadRoot}`;
          
          await photo.update({
            originalUrl: dbPath,
          });
          console.log(`✅ Database updated with new path: ${dbPath}`);

          console.log(`📁 Successfully organized ${filename} into ${category}/ folder`);
        } else {
          console.log(`ℹ️  Photo ${photoId} already in correct location (${category}/)`);
        }
      } catch (error: any) {
        console.error(`Failed to organize photo ${photoId}:`, error.message);
        // Try using the file organizer service as fallback
        try {
          const organizeResult = await fileOrganizerService.organizePhoto(photoId);
          if (organizeResult.success) {
            console.log(`📁 Organized photo ${photoId} into ${organizeResult.category}/ folder (via service)`);
          }
        } catch (fallbackError: any) {
          console.error(`Fallback organization also failed for photo ${photoId}:`, fallbackError.message);
        }
      }
    } catch (error: any) {
      console.error(`Auto-classification failed for photo ${photoId}:`, error.message);
      // Don't throw - this is a background process
    }
  }

  private extractKeyFromUrl(url: string): string {
    // Extract storage key from URL
    const urlObj = new URL(url, 'http://localhost');
    return urlObj.pathname.replace(/^\/uploads\//, '');
  }
}

// Singleton instance
export const uploadService = new UploadService();

