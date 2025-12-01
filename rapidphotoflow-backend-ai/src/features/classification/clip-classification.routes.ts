import { FastifyInstance } from 'fastify';
import { authenticate } from '../../shared/middleware/auth.js';
import { clipClassificationService } from './ai/clip-classification.service.js';
import { fileOrganizerService } from './file-organizer.service.js';
import { Classification } from './classification.model.js';
import { Photo } from '../photos/model/photo.model.js';
import { EVENT_CATEGORIES } from './classification.model.js';
import { Op } from 'sequelize';
import path from 'path';
import fs from 'fs/promises';

export default async function clipClassificationRoutes(fastify: FastifyInstance) {
  // All routes require authentication
  fastify.addHook('preHandler', authenticate);

  /**
   * POST /clip-classify/photo/:photoId - Classify a single photo using CLIP
   */
  fastify.post<{ Params: { photoId: string } }>('/photo/:photoId', {
    schema: {
      description: 'Classify a single photo using CLIP',
      tags: ['CLIP Classification'],
      security: [{ bearerAuth: [] }],
      params: {
        type: 'object',
        required: ['photoId'],
        properties: {
          photoId: { type: 'string' },
        },
      },
    },
  }, async (request, reply) => {
    try {
      const { photoId } = request.params;
      const userId = request.user!.userId;

      // Get photo
      const photo = await Photo.findByPk(photoId);
      if (!photo) {
        return reply.status(404).send({
          success: false,
          message: 'Photo not found',
        });
      }

      // Check ownership
      if (photo.uploadedBy !== userId) {
        return reply.status(403).send({
          success: false,
          message: 'Not authorized to classify this photo',
        });
      }

      // Build file path
      const relativePath = photo.originalUrl.replace(/^\//, '');
      const absolutePath = path.resolve(relativePath);

      // Check if file exists
      try {
        await fs.access(absolutePath);
      } catch {
        return reply.status(404).send({
          success: false,
          message: 'Photo file not found',
        });
      }

      // Classify using CLIP
      const startTime = Date.now();
      const classificationResult = await clipClassificationService.classifyImage(absolutePath);
      const processingTime = Date.now() - startTime;

      // Save classification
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

      // Automatically organize photo
      const organizeResult = await fileOrganizerService.organizePhoto(photoId);

      return reply.send({
        success: true,
        message: 'Photo classified successfully',
        data: {
          classification: {
            id: classification.id,
            photoId: classification.photoId,
            category: classification.category,
            confidence: classification.confidence,
            tags: classification.tags,
            description: classification.description,
            processingTimeMs: classification.processingTimeMs,
          },
          organization: organizeResult.success ? {
            category: organizeResult.category,
            newPath: organizeResult.newPath,
          } : null,
        },
      });
    } catch (error: any) {
      return reply.status(error.statusCode || 500).send({
        success: false,
        message: error.message || 'Classification failed',
      });
    }
  });

  /**
   * POST /clip-classify/batch - Classify multiple photos using CLIP
   */
  fastify.post<{ Body: { photoIds: string[] } }>('/batch', {
    schema: {
      description: 'Classify multiple photos using CLIP',
      tags: ['CLIP Classification'],
      security: [{ bearerAuth: [] }],
      body: {
        type: 'object',
        required: ['photoIds'],
        properties: {
          photoIds: {
            type: 'array',
            items: { type: 'string' },
            maxItems: 100,
          },
        },
      },
    },
  }, async (request, reply) => {
    try {
      const { photoIds } = request.body;
      const userId = request.user!.userId;

      const results = [];
      const errors = [];

      for (const photoId of photoIds) {
        try {
          const photo = await Photo.findByPk(photoId);
          if (!photo || photo.uploadedBy !== userId) {
            errors.push({ photoId, error: 'Photo not found or not authorized' });
            continue;
          }

          const relativePath = photo.originalUrl.replace(/^\//, '');
          const absolutePath = path.resolve(relativePath);

          try {
            await fs.access(absolutePath);
          } catch {
            errors.push({ photoId, error: 'Photo file not found' });
            continue;
          }

          const startTime = Date.now();
          const classificationResult = await clipClassificationService.classifyImage(absolutePath);
          const processingTime = Date.now() - startTime;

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

          // Organize photo
          await fileOrganizerService.organizePhoto(photoId);

          results.push({
            photoId,
            category: classification.category,
            confidence: classification.confidence,
          });
        } catch (error: any) {
          errors.push({ photoId, error: error.message });
        }
      }

      return reply.send({
        success: true,
        message: `Classified ${results.length} photos, ${errors.length} failed`,
        data: {
          results,
          errors,
          total: photoIds.length,
          successful: results.length,
          failed: errors.length,
        },
      });
    } catch (error: any) {
      return reply.status(error.statusCode || 500).send({
        success: false,
        message: error.message || 'Batch classification failed',
      });
    }
  });

  /**
   * GET /clip-classify/photos-by-category/:category - Get photos by CLIP classification category
   */
  fastify.get<{ 
    Params: { category: string }; 
    Querystring: { page?: number; limit?: number } 
  }>('/photos-by-category/:category', {
    schema: {
      description: 'Get photos classified by CLIP in a specific category',
      tags: ['CLIP Classification'],
      security: [{ bearerAuth: [] }],
      params: {
        type: 'object',
        required: ['category'],
        properties: {
          category: { type: 'string' },
        },
      },
      querystring: {
        type: 'object',
        properties: {
          page: { type: 'integer', default: 1 },
          limit: { type: 'integer', default: 24 },
        },
      },
    },
  }, async (request, reply) => {
    try {
      const { category } = request.params;
      const { page = 1, limit = 24 } = request.query;
      const userId = request.user!.userId;

      const offset = (page - 1) * limit;

      // Find CLIP classifications with this category
      const classifications = await Classification.findAll({
        where: {
          category,
          status: 'completed',
          aiModel: 'clip-vit-base-patch32',
        },
        attributes: ['photoId'],
      });

      const photoIds = classifications.map((c) => c.photoId);

      if (photoIds.length === 0) {
        return reply.send({
          success: true,
          data: [],
          pagination: {
            page,
            limit,
            total: 0,
            totalPages: 0,
          },
        });
      }

      // Get photos for this user
      const { count, rows } = await Photo.findAndCountAll({
        where: {
          id: { [Op.in]: photoIds },
          uploadedBy: userId,
        },
        limit,
        offset,
        order: [['createdAt', 'DESC']],
      });

      return reply.send({
        success: true,
        data: rows,
        pagination: {
          page,
          limit,
          total: count,
          totalPages: Math.ceil(count / limit),
        },
      });
    } catch (error: any) {
      return reply.status(error.statusCode || 500).send({
        success: false,
        message: error.message || 'Failed to get photos by category',
      });
    }
  });

  /**
   * POST /clip-classify/classify-folder - Classify all images in user's upload folder
   */
  fastify.post('/classify-folder', {
    schema: {
      description: 'Classify all images in user\'s upload folder and organize them by category',
      tags: ['CLIP Classification'],
      security: [{ bearerAuth: [] }],
    },
  }, async (request, reply) => {
    try {
      const userId = request.user!.userId;
      const UPLOAD_BASE_PATH = process.env.UPLOAD_PATH || 'uploads';
      
      // Resolve to absolute path
      const basePath = path.isAbsolute(UPLOAD_BASE_PATH) 
        ? UPLOAD_BASE_PATH 
        : path.resolve(process.cwd(), UPLOAD_BASE_PATH);
      
      const userUploadPath = path.join(basePath, 'users', userId);
      
      console.log('📂 Upload paths:');
      console.log('   UPLOAD_BASE_PATH:', UPLOAD_BASE_PATH);
      console.log('   Resolved base path:', basePath);
      console.log('   User upload path:', userUploadPath);
      console.log('   Current working directory:', process.cwd());
      
      // Check if user folder exists
      try {
        await fs.access(userUploadPath);
        console.log('✅ User folder exists');
        
        // List directory contents for debugging
        const rootContents = await fs.readdir(userUploadPath, { withFileTypes: true });
        console.log(`📋 Root directory contents (${rootContents.length} items):`);
        for (const item of rootContents) {
          console.log(`   ${item.isDirectory() ? '📁' : '📄'} ${item.name}`);
        }
      } catch (error: any) {
        console.error('❌ User folder access error:', error.message);
        return reply.status(404).send({
          success: false,
          message: `User upload folder not found at: ${userUploadPath}`,
        });
      }

      // Get all image files from user's folder (recursively, but skip category folders)
      const imageExtensions = ['.jpg', '.jpeg', '.png', '.webp', '.gif', '.bmp', '.tiff'];
      const imageFiles: string[] = [];
      const categoryFolders = new Set(EVENT_CATEGORIES);

      async function scanDirectory(dir: string, depth: number = 0) {
        try {
          const entries = await fs.readdir(dir, { withFileTypes: true });
          console.log(`🔍 Scanning directory (depth ${depth}): ${dir} - ${entries.length} items`);
          
          for (const entry of entries) {
            const fullPath = path.join(dir, entry.name);
            
            if (entry.isDirectory()) {
              // At root level (depth 0), skip category folders (already organized)
              const isCategoryFolder = categoryFolders.has(entry.name as any);
              
              if (depth === 0 && isCategoryFolder) {
                // Skip category folders at root level
                console.log(`   ⏭️  Skipping category folder: ${entry.name}`);
                continue;
              }
              
              // Recursively scan all other directories
              await scanDirectory(fullPath, depth + 1);
            } else if (entry.isFile()) {
              const ext = path.extname(entry.name).toLowerCase();
              if (imageExtensions.includes(ext)) {
                // Resolve to absolute path
                const absolutePath = path.resolve(fullPath);
                imageFiles.push(absolutePath);
                console.log(`   ✅ Found image: ${entry.name} at ${absolutePath}`);
              } else {
                console.log(`   ⏭️  Skipping non-image file: ${entry.name} (ext: ${ext})`);
              }
            }
          }
        } catch (error: any) {
          console.error(`❌ Error scanning directory ${dir}:`, error.message);
        }
      }

      console.log(`\n🔍 Starting directory scan...`);
      await scanDirectory(userUploadPath, 0);
      console.log(`\n📊 Scan complete: Found ${imageFiles.length} images`);
      
      if (imageFiles.length > 0) {
        console.log(`\n📸 First few images found:`);
        imageFiles.slice(0, 5).forEach((img, idx) => {
          console.log(`   ${idx + 1}. ${img}`);
        });
      }

      // If no images found by scanning, try to get images from database
      let userPhotos: any[] = [];
      if (imageFiles.length === 0) {
        console.log('⚠️  No images found by scanning. Checking database for user photos...');
        
        // Get all photos for this user from database
        userPhotos = await Photo.findAll({
          where: {
            uploadedBy: userId,
            status: 'completed',
          },
          attributes: ['id', 'originalUrl', 'filename', 'originalName'],
          limit: 1000, // Limit to prevent memory issues
        });

        console.log(`📊 Found ${userPhotos.length} photos in database`);

        // Try to resolve file paths from database URLs
        for (const photo of userPhotos) {
          try {
            let filePath = photo.originalUrl;
            
            // Remove leading slash if present
            if (filePath.startsWith('/')) {
              filePath = filePath.substring(1);
            }
            
            // Resolve to absolute path
            const absolutePath = path.isAbsolute(filePath) 
              ? filePath 
              : path.resolve(process.cwd(), filePath);
            
            // Check if file exists
            try {
              await fs.access(absolutePath);
              const ext = path.extname(absolutePath).toLowerCase();
              if (imageExtensions.includes(ext)) {
                imageFiles.push(absolutePath);
                console.log(`   ✅ Found image from DB: ${path.basename(absolutePath)}`);
              }
            } catch {
              console.log(`   ⚠️  File not found: ${absolutePath}`);
            }
          } catch (error: any) {
            console.log(`   ❌ Error processing photo ${photo.id}: ${error.message}`);
          }
        }

        console.log(`📊 Total images found (scan + DB): ${imageFiles.length}`);
      }

      if (imageFiles.length === 0) {
        return reply.send({
          success: false,
          message: 'No images found in upload folder or database. Please upload some images first.',
          data: {
            processed: 0,
            organized: 0,
            errors: [],
            scannedPath: userUploadPath,
            dbPhotosCount: userPhotos.length,
          },
        });
      }

      // Classify and organize each image
      const results = {
        processed: 0,
        organized: 0,
        errors: [] as Array<{ file: string; error: string }>,
        classifications: [] as Array<{ file: string; category: string; confidence: number }>,
      };

      for (const imagePath of imageFiles) {
        try {
          // Classify image
          const classificationResult = await clipClassificationService.classifyImage(imagePath);
          
          // Find or create photo record
          const filename = path.basename(imagePath);
          let photo = await Photo.findOne({
            where: {
              uploadedBy: userId,
              originalUrl: { [Op.like]: `%${filename}` },
            },
          });

          // If photo doesn't exist in DB, create a basic record
          if (!photo) {
            const stats = await fs.stat(imagePath);
            // Store path relative to upload root
            const pathRelativeToUploadRoot = path.relative(basePath, imagePath).replace(/\\/g, '/');
            const dbPath = `/${pathRelativeToUploadRoot}`;
            
            photo = await Photo.create({
              uploadedBy: userId,
              originalUrl: dbPath,
              filename,
              originalName: filename,
              size: stats.size,
              mimeType: `image/${path.extname(filename).slice(1)}`,
              status: 'completed',
            });
            console.log(`✅ Created new photo record with path: ${dbPath}`);
          }

          // Save classification
          await Classification.create({
            photoId: photo.id,
            status: 'completed',
            category: classificationResult.category,
            confidence: classificationResult.confidence,
            tags: classificationResult.tags,
            description: classificationResult.description,
            aiModel: 'clip-vit-base-patch32',
            processingTimeMs: 0,
            retryCount: 0,
          });

          // Organize file into category folder
          const category = classificationResult.category;
          const categoryPath = path.join(userUploadPath, category);
          await fs.mkdir(categoryPath, { recursive: true });

          const newPath = path.join(categoryPath, filename);
          
          // Only move if not already in correct location
          if (imagePath !== newPath) {
            await fs.rename(imagePath, newPath);
            
            // Update photo record with new path - relative to upload root
            // Static server serves from upload root with prefix /uploads/
            const pathRelativeToUploadRoot = path.relative(basePath, newPath).replace(/\\/g, '/');
            const dbPath = `/${pathRelativeToUploadRoot}`;
            
            await photo.update({
              originalUrl: dbPath,
            });
            
            console.log(`✅ Updated photo ${photo.id} path: ${dbPath}`);
            results.organized++;
          }

          results.processed++;
          results.classifications.push({
            file: filename,
            category,
            confidence: classificationResult.confidence,
          });
        } catch (error: any) {
          results.errors.push({
            file: path.basename(imagePath),
            error: error.message || 'Unknown error',
          });
        }
      }

      return reply.send({
        success: true,
        message: `Processed ${results.processed} images, organized ${results.organized} files`,
        data: results,
      });
    } catch (error: any) {
      return reply.status(error.statusCode || 500).send({
        success: false,
        message: error.message || 'Failed to classify folder',
      });
    }
  });

  /**
   * GET /clip-classify/stats - Get CLIP classification statistics
   */
  fastify.get('/stats', {
    schema: {
      description: 'Get CLIP classification statistics',
      tags: ['CLIP Classification'],
      security: [{ bearerAuth: [] }],
    },
  }, async (request, reply) => {
    try {
      const userId = request.user!.userId;

      // Get all CLIP classifications for user's photos
      const allClassifications = await Classification.findAll({
        where: {
          aiModel: 'clip-vit-base-patch32',
        },
      });

      // Get user's photos
      const userPhotos = await Photo.findAll({
        where: { uploadedBy: userId },
        attributes: ['id'],
      });

      const userPhotoIds = new Set(userPhotos.map(p => p.id));
      
      // Filter classifications for user's photos
      const stats = allClassifications.filter(c => userPhotoIds.has(c.photoId));

      const total = stats.length;
      const byCategory: Record<string, number> = {};
      let totalConfidence = 0;
      let totalProcessingTime = 0;

      stats.forEach((stat) => {
        if (stat.category) {
          byCategory[stat.category] = (byCategory[stat.category] || 0) + 1;
        }
        if (stat.confidence) {
          totalConfidence += stat.confidence;
        }
        if (stat.processingTimeMs) {
          totalProcessingTime += stat.processingTimeMs;
        }
      });

      return reply.send({
        success: true,
        data: {
          total,
          byCategory,
          avgConfidence: total > 0 ? totalConfidence / total : 0,
          avgProcessingTime: total > 0 ? totalProcessingTime / total : 0,
        },
      });
    } catch (error: any) {
      return reply.status(error.statusCode || 500).send({
        success: false,
        message: error.message || 'Failed to get statistics',
      });
    }
  });
}
