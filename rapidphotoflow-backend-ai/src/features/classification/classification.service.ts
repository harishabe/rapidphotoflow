import { Op } from 'sequelize';
import fs from 'fs';
import path from 'path';
import { Classification, ClassificationResult, EventCategory, EVENT_CATEGORIES } from './classification.model.js';
import { Photo } from '../photos/model/photo.model.js';
import {
  queueClassification,
  queueBatchClassification,
  getQueueStats,
  classificationEvents,
} from './queue/classification.queue.js';
import { classifyImage, estimateCost } from './ai/openai-vision.service.js';
import { NotFoundError } from '../../shared/middleware/error-handler.js';

// Backend URL for image URLs
const BACKEND_URL = process.env.BACKEND_URL || 'http://localhost:3000';

export interface ClassifyOptions {
  model?: 'gpt-4o' | 'gpt-4o-mini' | 'gpt-4-turbo';
  priority?: number;
  sync?: boolean; // If true, classify synchronously (for testing)
}

export interface ClassificationStats {
  total: number;
  pending: number;
  processing: number;
  completed: number;
  failed: number;
  byCategory: Record<EventCategory, number>;
  avgConfidence: number;
  avgProcessingTime: number;
}

class ClassificationService {
  /**
   * Classify a single photo
   */
  async classifyPhoto(photoId: string, options: ClassifyOptions = {}): Promise<Classification> {
    // Get photo
    const photo = await Photo.findByPk(photoId);
    if (!photo) {
      throw NotFoundError('Photo not found');
    }

    // Build full image URL
    const imageUrl = this.buildImageUrl(photo.originalUrl || photo.optimizedUrl || '');

    if (options.sync) {
      // Synchronous classification (for testing)
      return this.classifySync(photo, imageUrl, options);
    }

    // Try to queue for async processing
    const job = await queueClassification(photoId, imageUrl, {
      model: options.model,
      priority: options.priority,
    });

    // If queueing failed (Redis not available), use synchronous classification
    if (!job) {
      console.log(`💡 Queue not available, using synchronous classification for photo ${photoId}`);
      return this.classifySync(photo, imageUrl, options);
    }

    // Return pending classification
    const [classification] = await Classification.findOrCreate({
      where: { photoId },
      defaults: {
        photoId,
        aiModel: options.model || 'gpt-4o',
        status: 'pending',
        retryCount: 0,
      },
    });

    return classification;
  }

  /**
   * Classify multiple photos
   */
  async classifyBatch(
    photoIds: string[],
    options: ClassifyOptions = {}
  ): Promise<{ queued: number; skipped: number; classifications: Classification[] }> {
    const photos = await Photo.findAll({
      where: { id: { [Op.in]: photoIds } },
    });

    if (photos.length === 0) {
      return { queued: 0, skipped: 0, classifications: [] };
    }

    // Prepare photos with URLs
    const photosWithUrls = photos.map((photo) => ({
      id: photo.id,
      imageUrl: this.buildImageUrl(photo.originalUrl || photo.optimizedUrl || ''),
    }));

    // Try to queue all photos
    const jobs = await queueBatchClassification(photosWithUrls, {
      model: options.model,
      priority: options.priority,
    });

    // If queueing failed (Redis not available), use synchronous classification
    if (!jobs) {
      console.log(`💡 Queue not available, using synchronous batch classification for ${photos.length} photos`);
      const results = [];
      for (const photo of photos) {
        try {
          const imageUrl = this.buildImageUrl(photo.originalUrl || photo.optimizedUrl || '');
          const classification = await this.classifySync(photo, imageUrl, options);
          results.push(classification);
        } catch (error: any) {
          console.error(`Failed to classify photo ${photo.id}:`, error.message);
        }
      }
      return { queued: 0, skipped: 0, classifications: results };
    }

    // Get/create classification records
    const classifications = await Promise.all(
      photos.map(async (photo) => {
        const [classification] = await Classification.findOrCreate({
          where: { photoId: photo.id },
          defaults: {
            photoId: photo.id,
            aiModel: options.model || 'gpt-4o',
            status: 'pending',
            retryCount: 0,
          },
        });
        return classification;
      })
    );

    return {
      queued: photos.length,
      skipped: photoIds.length - photos.length,
      classifications,
    };
  }

  /**
   * Classify all unclassified photos for a user
   */
  async classifyAllUserPhotos(
    userId: string,
    options: ClassifyOptions = {}
  ): Promise<{ queued: number; alreadyClassified: number }> {
    // Find photos without classification
    const photos = await Photo.findAll({
      where: {
        uploadedBy: userId,
        status: 'completed', // Only classify completed uploads
      },
      include: [{
        model: Classification,
        as: 'classification',
        required: false,
      }],
    });

    // Filter photos that need classification
    const needsClassification = photos.filter((photo: any) => {
      return !photo.classification || photo.classification.status === 'failed';
    });

    if (needsClassification.length === 0) {
      return { queued: 0, alreadyClassified: photos.length };
    }

    // Queue for classification
    const photosWithUrls = needsClassification.map((photo) => ({
      id: photo.id,
      imageUrl: this.buildImageUrl(photo.originalUrl || photo.optimizedUrl || ''),
    }));

    const jobs = await queueBatchClassification(photosWithUrls, options);

    // If queueing failed (Redis not available), classify synchronously
    if (!jobs) {
      console.log(`💡 Queue not available, classifying ${needsClassification.length} photos synchronously`);
      for (const photo of needsClassification) {
        try {
          const imageUrl = this.buildImageUrl(photo.originalUrl || photo.optimizedUrl || '');
          await this.classifySync(photo, imageUrl, options);
        } catch (error: any) {
          console.error(`Failed to classify photo ${photo.id}:`, error.message);
        }
      }
    }

    return {
      queued: needsClassification.length,
      alreadyClassified: photos.length - needsClassification.length,
    };
  }

  /**
   * Get classification for a photo
   */
  async getClassification(photoId: string): Promise<Classification | null> {
    return Classification.findOne({ where: { photoId } });
  }

  /**
   * Get classifications for user's photos
   */
  async getUserClassifications(
    userId: string,
    options: {
      status?: string;
      category?: string;
      page?: number;
      limit?: number;
    } = {}
  ): Promise<{
    classifications: Classification[];
    pagination: { page: number; limit: number; total: number; totalPages: number };
  }> {
    const { status, category, page = 1, limit = 20 } = options;
    const offset = (page - 1) * limit;

    // Build where clause
    const whereClause: any = {};
    if (status) whereClause.status = status;
    if (category) whereClause.category = category;

    // Get user's photo IDs
    const userPhotos = await Photo.findAll({
      where: { uploadedBy: userId },
      attributes: ['id'],
    });
    const photoIds = userPhotos.map((p) => p.id);

    if (photoIds.length === 0) {
      return {
        classifications: [],
        pagination: { page, limit, total: 0, totalPages: 0 },
      };
    }

    whereClause.photoId = { [Op.in]: photoIds };

    const { count, rows } = await Classification.findAndCountAll({
      where: whereClause,
      limit,
      offset,
      order: [['createdAt', 'DESC']],
    });

    return {
      classifications: rows,
      pagination: {
        page,
        limit,
        total: count,
        totalPages: Math.ceil(count / limit),
      },
    };
  }

  /**
   * Get classification statistics for a user
   */
  async getUserStats(userId: string): Promise<ClassificationStats> {
    // Get user's photo IDs
    const userPhotos = await Photo.findAll({
      where: { uploadedBy: userId },
      attributes: ['id'],
    });
    const photoIds = userPhotos.map((p) => p.id);

    if (photoIds.length === 0) {
      return {
        total: 0,
        pending: 0,
        processing: 0,
        completed: 0,
        failed: 0,
        byCategory: {} as Record<EventCategory, number>,
        avgConfidence: 0,
        avgProcessingTime: 0,
      };
    }

    // Get all classifications
    const classifications = await Classification.findAll({
      where: { photoId: { [Op.in]: photoIds } },
    });

    // Calculate stats
    const stats: ClassificationStats = {
      total: photoIds.length, // Total number of photos, not classifications
      pending: 0,
      processing: 0,
      completed: 0,
      failed: 0,
      byCategory: {} as Record<EventCategory, number>,
      avgConfidence: 0,
      avgProcessingTime: 0,
    };

    let totalConfidence = 0;
    let totalProcessingTime = 0;
    let completedCount = 0;

    for (const c of classifications) {
      stats[c.status as keyof Pick<ClassificationStats, 'pending' | 'processing' | 'completed' | 'failed'>]++;

      if (c.status === 'completed' && c.category) {
        stats.byCategory[c.category as EventCategory] = (stats.byCategory[c.category as EventCategory] || 0) + 1;

        if (c.confidence) {
          totalConfidence += c.confidence;
          completedCount++;
        }
        if (c.processingTimeMs) {
          totalProcessingTime += c.processingTimeMs;
        }
      }
    }

    if (completedCount > 0) {
      stats.avgConfidence = totalConfidence / completedCount;
      stats.avgProcessingTime = totalProcessingTime / completedCount;
    }

    return stats;
  }

  /**
   * Get photos by category
   */
  async getPhotosByCategory(
    userId: string,
    category: EventCategory,
    options: { page?: number; limit?: number } = {}
  ): Promise<{
    photos: Photo[];
    pagination: { page: number; limit: number; total: number; totalPages: number };
  }> {
    const { page = 1, limit = 20 } = options;
    const offset = (page - 1) * limit;

    // Find classifications with this category
    const classifications = await Classification.findAll({
      where: { category, status: 'completed' },
      attributes: ['photoId'],
    });

    const photoIds = classifications.map((c) => c.photoId);

    const { count, rows } = await Photo.findAndCountAll({
      where: {
        id: { [Op.in]: photoIds },
        uploadedBy: userId,
      },
      limit,
      offset,
      order: [['createdAt', 'DESC']],
    });

    return {
      photos: rows,
      pagination: {
        page,
        limit,
        total: count,
        totalPages: Math.ceil(count / limit),
      },
    };
  }

  /**
   * Retry failed classification
   */
  async retryClassification(photoId: string, options: ClassifyOptions = {}): Promise<Classification> {
    const classification = await Classification.findOne({ where: { photoId } });

    if (!classification) {
      throw NotFoundError('Classification not found');
    }

    if (classification.status !== 'failed') {
      throw new Error('Can only retry failed classifications');
    }

    // Reset and requeue
    await classification.update({
      status: 'pending',
      error: undefined,
    });

    return this.classifyPhoto(photoId, options);
  }

  /**
   * Get queue statistics
   */
  async getQueueStats() {
    return getQueueStats();
  }

  /**
   * Get cost estimate for classifying photos
   */
  getEstimatedCost(photoCount: number, model: string = 'gpt-4o') {
    return estimateCost(photoCount, model);
  }

  /**
   * Synchronous classification (for testing or single photos)
   */
  private async classifySync(
    photo: Photo,
    imageUrl: string,
    options: ClassifyOptions
  ): Promise<Classification> {
    const startTime = Date.now();

    // Create/update classification record
    let [classification] = await Classification.findOrCreate({
      where: { photoId: photo.id },
      defaults: {
        photoId: photo.id,
        aiModel: options.model || 'gpt-4o',
        status: 'processing',
        retryCount: 0,
      },
    });

    await classification.update({ status: 'processing' });

    try {
      // Try to read image as base64 for local development (OpenAI can't access localhost)
      const imageBase64 = await this.readImageAsBase64(imageUrl);

      // Call OpenAI Vision API
      const result = await classifyImage({
        imageUrl: imageBase64 ? undefined : imageUrl,
        imageBase64: imageBase64 || undefined,
        model: options.model || 'gpt-4o',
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

      // Reload to get updated data
      await classification.reload();

      return classification;

    } catch (error: any) {
      const processingTimeMs = Date.now() - startTime;

      await classification.update({
        status: 'failed',
        error: error.message,
        processingTimeMs,
      });

      await classification.reload();
      throw error;
    }
  }

  /**
   * Read image file as base64 string
   */
  private async readImageAsBase64(imageUrl: string): Promise<string | null> {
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

      // If path already contains 'uploads/', strip it to avoid duplication if we're joining with uploadDir
      // This depends on how the path is stored in DB. Assuming it might be 'uploads/filename.jpg' or just 'filename.jpg'
      // If relativePath starts with the uploadDir name, we might need to be careful.
      // Let's assume standard relative path from project root or inside uploads.

      // Simple check: if file exists at project_root/relativePath, use it.
      // If not, try project_root/uploads/relativePath

      let absolutePath = path.resolve(process.cwd(), relativePath);

      if (!fs.existsSync(absolutePath)) {
        absolutePath = path.resolve(process.cwd(), uploadDir, relativePath);

        // Handle case where relativePath already included 'uploads/' but uploadDir is also 'uploads'
        if (!fs.existsSync(absolutePath) && relativePath.startsWith('uploads/')) {
          const strippedPath = relativePath.replace(/^uploads\//, '');
          absolutePath = path.resolve(process.cwd(), uploadDir, strippedPath);
        }
      }

      // Check if file exists
      if (!fs.existsSync(absolutePath)) {
        console.warn(`Image file not found at ${absolutePath}`);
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

  /**
   * Build full image URL from relative path
   */
  private buildImageUrl(path: string): string {
    if (path.startsWith('http://') || path.startsWith('https://')) {
      return path;
    }
    return `${BACKEND_URL}${path.startsWith('/') ? '' : '/'}${path}`;
  }

  /**
   * Subscribe to classification events
   */
  onClassificationComplete(callback: (data: any) => void): void {
    classificationEvents.on('completed', callback);
  }

  onClassificationFailed(callback: (data: any) => void): void {
    classificationEvents.on('failed', callback);
  }
}

export const classificationService = new ClassificationService();

