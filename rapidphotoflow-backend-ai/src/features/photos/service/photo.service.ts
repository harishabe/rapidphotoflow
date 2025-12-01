import { Op } from 'sequelize';
import { Photo, CreatePhotoDTO, UpdatePhotoDTO, PhotoListResponse } from '../model/photo.model.js';
import { Classification } from '../../classification/classification.model.js';
import { NotFoundError, ForbiddenError } from '../../../shared/middleware/error-handler.js';

interface GetPhotosOptions {
  status?: string;
  page?: number;
  limit?: number;
  imageType?: 'thumbnail' | 'optimized' | 'original';
}

class PhotoService {
  async create(data: CreatePhotoDTO): Promise<Photo> {
    return Photo.create({
      uploadedBy: data.uploadedBy || data.userId || '',
      filename: data.filename,
      originalName: data.originalName || data.filename,
      originalUrl: data.originalUrl,
      mimeType: data.mimeType || 'application/octet-stream',
      size: data.size || 0,
      metadata: data.metadata || {},
      status: 'pending',
    });
  }

  async getById(id: string, userId?: string): Promise<Photo> {
    const photo = await Photo.findByPk(id);
    if (!photo) {
      throw NotFoundError('Photo not found');
    }
    
    // Check ownership if userId provided
    if (userId && photo.uploadedBy !== userId) {
      throw ForbiddenError('Not authorized to access this photo');
    }
    
    return photo;
  }

  async findById(id: string): Promise<Photo | null> {
    return Photo.findByPk(id);
  }

  async getByUser(
    userId: string,
    options: GetPhotosOptions = {}
  ): Promise<{ photos: Photo[]; pagination: { page: number; limit: number; total: number; totalPages: number } }> {
    if (!userId) {
      throw new Error('User ID is required');
    }

    const { status, page = 1, limit = 20, imageType } = options;
    const offset = (page - 1) * limit;

    // Always filter by userId to ensure user isolation
    const whereClause: any = { uploadedBy: userId };
    if (status) whereClause.status = status;

    // Filter by image type availability
    if (imageType) {
      switch (imageType) {
        case 'thumbnail':
          whereClause.thumbnailUrl = { [Op.ne]: null };
          break;
        case 'optimized':
          whereClause.optimizedUrl = { [Op.ne]: null };
          break;
        case 'original':
          // Original URL should always exist, but we can still filter for it
          whereClause.originalUrl = { [Op.ne]: null };
          break;
      }
    }

    const { count, rows } = await Photo.findAndCountAll({
      where: whereClause,
      limit,
      offset,
      order: [['createdAt', 'DESC']],
    });

    // Double-check: ensure all returned photos belong to the requesting user
    const unauthorizedPhotos = rows.filter(photo => photo.uploadedBy !== userId);
    if (unauthorizedPhotos.length > 0) {
      throw new Error('Security violation: Found photos that do not belong to the requesting user');
    }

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

  async findByUserId(userId: string, page: number = 1, limit: number = 20, status?: string): Promise<PhotoListResponse> {
    const offset = (page - 1) * limit;
    const whereClause: any = { uploadedBy: userId };
    if (status) whereClause.status = status;

    const { count, rows } = await Photo.findAndCountAll({
      where: whereClause,
      limit,
      offset,
      order: [['createdAt', 'DESC']],
    });

    return {
      photos: rows,
      total: count,
      page,
      limit,
      totalPages: Math.ceil(count / limit),
    };
  }

  async getAll(
    options: GetPhotosOptions = {}
  ): Promise<{ photos: Photo[]; pagination: { page: number; limit: number; total: number; totalPages: number } }> {
    const { status, page = 1, limit = 20 } = options;
    const offset = (page - 1) * limit;

    const whereClause: any = {};
    if (status) whereClause.status = status;

    const { count, rows } = await Photo.findAndCountAll({
      where: whereClause,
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

  async findAll(page: number = 1, limit: number = 20, status?: string): Promise<PhotoListResponse> {
    const offset = (page - 1) * limit;
    const whereClause: any = {};
    if (status) whereClause.status = status;

    const { count, rows } = await Photo.findAndCountAll({
      where: whereClause,
      limit,
      offset,
      order: [['createdAt', 'DESC']],
    });

    return {
      photos: rows,
      total: count,
      page,
      limit,
      totalPages: Math.ceil(count / limit),
    };
  }

  async update(id: string, data: UpdatePhotoDTO, userId?: string): Promise<Photo> {
    const photo = await Photo.findByPk(id);
    if (!photo) {
      throw NotFoundError('Photo not found');
    }

    // Check ownership if userId provided (admin routes don't need this check)
    if (userId && photo.uploadedBy !== userId) {
      throw ForbiddenError('Not authorized to update this photo');
    }

    await photo.update(data);
    return photo;
  }

  async delete(id: string, userId?: string): Promise<void> {
    const photo = await Photo.findByPk(id);
    if (!photo) {
      throw NotFoundError('Photo not found');
    }

    // Check ownership if userId provided
    if (userId && photo.uploadedBy !== userId) {
      throw ForbiddenError('Not authorized to delete this photo');
    }

    await photo.destroy();
  }

  async deleteBatch(ids: string[], userId: string): Promise<void> {
    await Photo.destroy({
      where: {
        id: { [Op.in]: ids },
        uploadedBy: userId,
      },
    });
  }

  async deleteAll(userId: string): Promise<void> {
    await Photo.destroy({
      where: {
        uploadedBy: userId,
      },
    });
  }

  async getPending(): Promise<Photo[]> {
    return Photo.findAll({
      where: { status: 'pending' },
      order: [['createdAt', 'ASC']],
      limit: 100,
    });
  }

  async getPendingPhotos(limit: number = 10): Promise<Photo[]> {
    return Photo.findAll({
      where: { status: 'pending' },
      order: [['createdAt', 'ASC']],
      limit,
    });
  }

  async getQueueStatus(userId: string): Promise<{
    pending: number;
    processing: number;
    completed: number;
    failed: number;
    total: number;
  }> {
    const [pending, processing, completed, failed, total] = await Promise.all([
      Photo.count({ where: { uploadedBy: userId, status: 'pending' } }),
      Photo.count({ where: { uploadedBy: userId, status: 'processing' } }),
      Photo.count({ where: { uploadedBy: userId, status: 'completed' } }),
      Photo.count({ where: { uploadedBy: userId, status: 'failed' } }),
      Photo.count({ where: { uploadedBy: userId } }),
    ]);

    return {
      pending,
      processing,
      completed,
      failed,
      total,
    };
  }

  /**
   * Calculate total storage used by a user (sum of all photo sizes)
   */
  async getStorageUsed(userId: string): Promise<number> {
    if (!userId) {
      throw new Error('User ID is required for storage calculation');
    }

    // Use Sequelize's sum function for accurate calculation
    const result = await Photo.sum('size', {
      where: { uploadedBy: userId },
    });

    // Convert BigInt to Number safely (handle potential BigInt return)
    if (typeof result === 'bigint') {
      // For very large numbers, we'll cap at Number.MAX_SAFE_INTEGER
      const maxSafe = BigInt(Number.MAX_SAFE_INTEGER);
      return result > maxSafe ? Number.MAX_SAFE_INTEGER : Number(result);
    }

    return Number(result || 0);
  }

  /**
   * Get recent activity for a user (recent uploads and status changes)
   */
  async getRecentActivity(userId: string, limit: number = 10): Promise<any[]> {
    if (!userId) {
      throw new Error('User ID is required for recent activity');
    }

    console.log(`[getRecentActivity] Fetching recent activity for userId: ${userId}, limit: ${limit}`);

    // Get recent photos ordered by creation date, including classification info
    const photos = await Photo.findAll({
      where: { uploadedBy: userId },
      order: [['createdAt', 'DESC']],
      limit,
      attributes: [
        'id',
        'filename',
        'originalName',
        'originalUrl',
        'thumbnailUrl',
        'optimizedUrl',
        'status',
        'size',
        'width',
        'height',
        'metadata',
        'createdAt',
        'updatedAt',
      ],
      include: [{
        model: Classification,
        as: 'classification',
        required: false,
        attributes: ['id', 'status', 'category', 'confidence', 'createdAt'],
      }],
      raw: false, // Ensure we get Sequelize instances
    });

    console.log(`[getRecentActivity] Found ${photos.length} photos`);

    // Transform photos to include upload time and proper serialization
    const result = photos.map((photo, index) => {
      const photoInstance = photo as any;
      
      // Try toJSON first - this is the most reliable method
      let photoData: any;
      try {
        if (photoInstance.toJSON && typeof photoInstance.toJSON === 'function') {
          photoData = photoInstance.toJSON();
        } else {
          // Fallback: manually extract data
          photoData = {
            id: photoInstance.id,
            filename: photoInstance.filename,
            originalName: photoInstance.originalName,
            originalUrl: photoInstance.originalUrl,
            thumbnailUrl: photoInstance.thumbnailUrl,
            optimizedUrl: photoInstance.optimizedUrl,
            status: photoInstance.status,
            size: photoInstance.size,
            width: photoInstance.width,
            height: photoInstance.height,
            metadata: photoInstance.metadata,
            createdAt: photoInstance.createdAt,
            updatedAt: photoInstance.updatedAt,
            classification: photoInstance.classification,
          };
        }
      } catch (error) {
        console.error(`[getRecentActivity] Error serializing photo ${index}:`, error);
        return null;
      }
      
      // Directly access properties from Sequelize instance
      // This is more reliable than get() or toJSON() when using includes
      const photoId = photoData?.id || photoInstance.id || photoInstance.dataValues?.id;
      
      // If no ID found, skip this photo
      if (!photoId) {
        console.warn(`[getRecentActivity] Photo ${index} missing ID:`, {
          hasPhotoData: !!photoData,
          hasInstance: !!photoInstance,
          hasDataValues: !!photoInstance?.dataValues,
          photoDataKeys: photoData ? Object.keys(photoData) : [],
          instanceKeys: photoInstance ? Object.keys(photoInstance).slice(0, 10) : [],
        });
        return null;
      }
      
      console.log(`[getRecentActivity] Processing photo ${index}: id=${photoId}, filename=${photoData?.filename || photoInstance.filename}`);
      
      // Get classification data if available
      const classificationInstance = photoData?.classification || photoInstance.classification || photoInstance.dataValues?.classification;
      let classificationData: any = null;
      
      if (classificationInstance) {
        try {
          if (classificationInstance.toJSON && typeof classificationInstance.toJSON === 'function') {
            classificationData = classificationInstance.toJSON();
          } else {
            classificationData = classificationInstance;
          }
        } catch (error) {
          console.warn(`[getRecentActivity] Error serializing classification for photo ${photoId}:`, error);
        }
      }
      
      // Format dates as ISO strings
      const formatDate = (date: any): string => {
        if (!date) return new Date().toISOString();
        if (date instanceof Date) return date.toISOString();
        if (typeof date === 'string') {
          const parsed = new Date(date);
          return isNaN(parsed.getTime()) ? new Date().toISOString() : parsed.toISOString();
        }
        return new Date(date).toISOString();
      };
      
      // Extract all photo properties - prefer photoData from toJSON(), fallback to direct access
      const createdAt = photoData?.createdAt || photoInstance.createdAt || photoInstance.dataValues?.createdAt;
      const updatedAt = photoData?.updatedAt || photoInstance.updatedAt || photoInstance.dataValues?.updatedAt;
      const createdAtDate = createdAt ? new Date(createdAt) : new Date();
      const updatedAtDate = updatedAt ? new Date(updatedAt) : new Date();
      const uploadTimeMs = Math.max(0, updatedAtDate.getTime() - createdAtDate.getTime());
      
      // Get processing time from metadata if available
      const metadata = photoData?.metadata || photoInstance.metadata || photoInstance.dataValues?.metadata || {};
      const processingTimeMs = (metadata && typeof metadata === 'object' && 'processingTime' in metadata) 
        ? metadata.processingTime 
        : uploadTimeMs;
      
      // Ensure we have a valid filename or originalName
      const filename = String(photoData?.filename || photoInstance.filename || '');
      const originalName = String(photoData?.originalName || photoInstance.originalName || filename || '');
      
      // Skip if we don't have at least a filename
      if (!filename && !originalName) {
        console.warn(`[getRecentActivity] Photo ${photoId} missing both filename and originalName`);
        return null;
      }
      
      const resultItem = {
        id: String(photoId),
        filename: filename,
        originalName: originalName,
        originalUrl: String(photoData?.originalUrl || photoInstance.originalUrl || ''),
        thumbnailUrl: photoData?.thumbnailUrl || photoInstance.thumbnailUrl || photoInstance.dataValues?.thumbnailUrl || undefined,
        optimizedUrl: photoData?.optimizedUrl || photoInstance.optimizedUrl || photoInstance.dataValues?.optimizedUrl || undefined,
        status: String(photoData?.status || photoInstance.status || 'pending'),
        size: Number(photoData?.size || photoInstance.size || 0),
        width: (photoData?.width || photoInstance.width) ? Number(photoData?.width || photoInstance.width) : undefined,
        height: (photoData?.height || photoInstance.height) ? Number(photoData?.height || photoInstance.height) : undefined,
        createdAt: formatDate(createdAt),
        updatedAt: formatDate(updatedAt),
        uploadTimeMs: uploadTimeMs,
        processingTimeMs: processingTimeMs,
        classification: classificationData ? {
          id: String(classificationData.id || ''),
          status: String(classificationData.status || ''),
          category: classificationData.category ? String(classificationData.category) : undefined,
          confidence: classificationData.confidence ? Number(classificationData.confidence) : undefined,
          createdAt: formatDate(classificationData.createdAt),
        } : null,
      };
      
      console.log(`[getRecentActivity] Serialized photo ${index}:`, {
        id: resultItem.id,
        filename: resultItem.filename,
        originalName: resultItem.originalName,
        hasUrl: !!resultItem.originalUrl,
      });
      
      return resultItem;
    }).filter((item: any) => item !== null && item.id); // Remove any null entries or entries without id
    
    console.log(`[getRecentActivity] Returning ${result.length} valid activities`);
    return result;
  }
}

export const photoService = new PhotoService();

