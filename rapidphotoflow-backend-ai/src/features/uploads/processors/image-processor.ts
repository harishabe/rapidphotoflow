import sharp from 'sharp';
import { Readable, Transform, PassThrough } from 'stream';
import { pipeline } from 'stream/promises';
import { StorageProvider } from '../storage/index.js';

export interface ImageProcessingOptions {
  generateThumbnail?: boolean;
  thumbnailSize?: number;
  generateOptimized?: boolean;
  optimizedMaxWidth?: number;
  optimizedMaxHeight?: number;
  optimizedQuality?: number;
  preserveOriginal?: boolean;
  outputFormat?: 'jpeg' | 'png' | 'webp' | 'avif' | 'original';
}

export interface ProcessedImage {
  id: string;
  originalName: string;
  mimeType: string;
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
    width: number;
    height: number;
  };
  metadata: {
    format: string;
    width: number;
    height: number;
    space: string;
    channels: number;
    hasAlpha: boolean;
    orientation?: number;
  };
  processingTime: number;
}

export interface StreamProcessingResult {
  original: {
    stream: PassThrough;
    promise: Promise<{ size: number; key: string; url: string }>;
  };
  optimized?: {
    stream: PassThrough;
    promise: Promise<{ size: number; key: string; url: string; width: number; height: number }>;
  };
  thumbnail?: {
    stream: PassThrough;
    promise: Promise<{ size: number; key: string; url: string; width: number; height: number }>;
  };
  metadata: Promise<sharp.Metadata>;
}

const DEFAULT_OPTIONS: ImageProcessingOptions = {
  generateThumbnail: true,
  thumbnailSize: 200,
  generateOptimized: true,
  optimizedMaxWidth: 1920,
  optimizedMaxHeight: 1080,
  optimizedQuality: 85,
  preserveOriginal: true,
  outputFormat: 'original',
};

export class ImageProcessor {
  private storage: StorageProvider;
  private options: ImageProcessingOptions;

  constructor(storage: StorageProvider, options: Partial<ImageProcessingOptions> = {}) {
    this.storage = storage;
    this.options = { ...DEFAULT_OPTIONS, ...options };
    
    // Configure Sharp for high performance
    sharp.cache({ memory: 256, files: 50, items: 200 });
    sharp.concurrency(4); // Limit concurrent Sharp operations
    sharp.simd(true); // Enable SIMD optimizations
  }

  /**
   * Generate user-based storage path with date grouping
   * Format: users/{userId}/YYYY/MM/{type}/{imageId}{ext}
   */
  private generateStoragePath(userId: string, imageId: string, type: 'originals' | 'optimized' | 'thumbnails', ext: string): string {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    
    // Structure: users/{userId}/YYYY/MM/{type}/{imageId}{ext}
    return `users/${userId}/${year}/${month}/${type}/${imageId}${ext}`;
  }

  /**
   * Process an image stream with multiple output streams (original, optimized, thumbnail)
   * Uses stream tee-ing for efficient memory usage
   */
  async processStream(
    inputStream: Readable,
    imageId: string,
    filename: string,
    mimeType: string,
    userId: string
  ): Promise<ProcessedImage> {
    const startTime = Date.now();
    const ext = this.getExtension(filename, mimeType);
    
    // Create Sharp pipeline for metadata extraction
    const metadataExtractor = sharp();
    const metadataPromise = new Promise<sharp.Metadata>((resolve, reject) => {
      metadataExtractor.metadata().then(resolve).catch(reject);
    });

    // Create passthrough streams for tee-ing
    const originalPass = new PassThrough({ highWaterMark: 1024 * 1024 });
    const processPass = new PassThrough({ highWaterMark: 1024 * 1024 });

    // Tee the input stream
    inputStream.pipe(originalPass);
    inputStream.pipe(processPass);
    inputStream.pipe(metadataExtractor);

    const results: ProcessedImage = {
      id: imageId,
      originalName: filename,
      mimeType,
      metadata: {} as any,
      processingTime: 0,
    };

    const promises: Promise<void>[] = [];

    // Store original (lossless) - using user-based path structure
    if (this.options.preserveOriginal) {
      const originalKey = this.generateStoragePath(userId, imageId, 'originals', ext);
      const { stream: writeStream, promise: writePromise } = await this.storage.getWriteStream(originalKey);
      
      originalPass.pipe(writeStream);
      
      promises.push(
        writePromise.then((result) => {
          results.original = {
            key: originalKey,
            url: result.url,
            size: result.size,
            width: 0,
            height: 0,
          };
        })
      );
    } else {
      originalPass.resume(); // Drain if not storing
    }

    // Get metadata first to determine dimensions
    const metadata = await metadataPromise;
    results.metadata = {
      format: metadata.format || 'unknown',
      width: metadata.width || 0,
      height: metadata.height || 0,
      space: metadata.space || 'unknown',
      channels: metadata.channels || 0,
      hasAlpha: metadata.hasAlpha || false,
      orientation: metadata.orientation,
    };

    if (results.original) {
      results.original.width = metadata.width || 0;
      results.original.height = metadata.height || 0;
    }

    // Generate optimized version - using user-based path structure
    if (this.options.generateOptimized) {
      const optimizedKey = this.generateStoragePath(userId, imageId, 'optimized', this.getOutputExtension(ext));
      const { stream: optimizedWrite, promise: optimizedPromise } = await this.storage.getWriteStream(optimizedKey);

      const optimizeTransform = this.createOptimizeTransform(metadata);
      
      // Create a new passthrough to read from processPass
      const optimizeInput = new PassThrough({ highWaterMark: 1024 * 1024 });
      processPass.pipe(optimizeInput);
      
      pipeline(optimizeInput, optimizeTransform, optimizedWrite).catch(console.error);
      
      promises.push(
        optimizedPromise.then((result) => {
          results.optimized = {
            key: optimizedKey,
            url: result.url,
            size: result.size,
            width: Math.min(metadata.width || 0, this.options.optimizedMaxWidth!),
            height: Math.min(metadata.height || 0, this.options.optimizedMaxHeight!),
          };
        })
      );
    }

    // Generate thumbnail - using user-based path structure
    if (this.options.generateThumbnail) {
      const thumbnailKey = this.generateStoragePath(userId, imageId, 'thumbnails', this.getOutputExtension(ext));
      const { stream: thumbnailWrite, promise: thumbnailPromise } = await this.storage.getWriteStream(thumbnailKey);

      const thumbnailTransform = this.createThumbnailTransform();
      
      // Create a new passthrough for thumbnail processing
      const thumbInput = new PassThrough({ highWaterMark: 1024 * 1024 });
      
      // Pipe processPass to thumbnail transform
      // Note: This creates a copy of the stream for thumbnail generation
      processPass.pipe(thumbInput);
      
      // Process thumbnail through transform pipeline
      pipeline(thumbInput, thumbnailTransform, thumbnailWrite).catch((err) => {
        console.error('Thumbnail generation failed:', err);
      });
      
      promises.push(
        thumbnailPromise.then((result) => {
          results.thumbnail = {
            key: thumbnailKey,
            url: result.url,
            size: result.size,
            width: this.options.thumbnailSize!,
            height: this.options.thumbnailSize!,
          };
        }).catch(() => {
          // Thumbnail generation is optional - don't fail the whole upload
        })
      );
    }

    // Wait for all operations
    await Promise.all(promises);

    results.processingTime = Date.now() - startTime;
    return results;
  }

  /**
   * Simple single-stream processing for one image
   */
  async processSingleImage(
    inputStream: Readable,
    imageId: string,
    filename: string,
    userId: string
  ): Promise<ProcessedImage> {
    const startTime = Date.now();
    const ext = this.getExtension(filename, 'image/jpeg');

    // Collect the stream into a buffer for Sharp processing
    const chunks: Buffer[] = [];
    for await (const chunk of inputStream) {
      chunks.push(chunk);
    }
    const buffer = Buffer.concat(chunks);

    // Get metadata
    const metadata = await sharp(buffer).metadata();

    const results: ProcessedImage = {
      id: imageId,
      originalName: filename,
      mimeType: `image/${metadata.format}`,
      metadata: {
        format: metadata.format || 'unknown',
        width: metadata.width || 0,
        height: metadata.height || 0,
        space: metadata.space || 'unknown',
        channels: metadata.channels || 0,
        hasAlpha: metadata.hasAlpha || false,
        orientation: metadata.orientation,
      },
      processingTime: 0,
    };

    // Store original - using user-based path structure
    if (this.options.preserveOriginal) {
      const originalKey = this.generateStoragePath(userId, imageId, 'originals', ext);
      const { stream: writeStream, promise } = await this.storage.getWriteStream(originalKey);
      writeStream.end(buffer);
      const result = await promise;
      results.original = {
        key: originalKey,
        url: result.url,
        size: buffer.length,
        width: metadata.width || 0,
        height: metadata.height || 0,
      };
    }

    // Generate optimized - using user-based path structure
    if (this.options.generateOptimized) {
      const optimizedKey = this.generateStoragePath(userId, imageId, 'optimized', this.getOutputExtension(ext));
      const optimizedBuffer = await sharp(buffer)
        .resize(this.options.optimizedMaxWidth, this.options.optimizedMaxHeight, {
          fit: 'inside',
          withoutEnlargement: true,
        })
        .jpeg({ quality: this.options.optimizedQuality, mozjpeg: true })
        .toBuffer();

      const { stream: writeStream, promise } = await this.storage.getWriteStream(optimizedKey);
      writeStream.end(optimizedBuffer);
      const result = await promise;

      const optimizedMeta = await sharp(optimizedBuffer).metadata();
      results.optimized = {
        key: optimizedKey,
        url: result.url,
        size: optimizedBuffer.length,
        width: optimizedMeta.width || 0,
        height: optimizedMeta.height || 0,
      };
    }

    // Generate thumbnail - using user-based path structure
    if (this.options.generateThumbnail) {
      const thumbnailKey = this.generateStoragePath(userId, imageId, 'thumbnails', this.getOutputExtension(ext));
      const thumbnailBuffer = await sharp(buffer)
        .resize(this.options.thumbnailSize, this.options.thumbnailSize, {
          fit: 'cover',
          position: 'center',
        })
        .jpeg({ quality: 80 })
        .toBuffer();

      const { stream: writeStream, promise } = await this.storage.getWriteStream(thumbnailKey);
      writeStream.end(thumbnailBuffer);
      const result = await promise;

      results.thumbnail = {
        key: thumbnailKey,
        url: result.url,
        size: thumbnailBuffer.length,
        width: this.options.thumbnailSize!,
        height: this.options.thumbnailSize!,
      };
    }

    results.processingTime = Date.now() - startTime;
    return results;
  }

  private createOptimizeTransform(metadata: sharp.Metadata): Transform {
    const transform = sharp({
      failOnError: false,
      limitInputPixels: 268402689, // ~16384 x 16384
    })
      .resize(this.options.optimizedMaxWidth, this.options.optimizedMaxHeight, {
        fit: 'inside',
        withoutEnlargement: true,
      })
      .jpeg({
        quality: this.options.optimizedQuality,
        mozjpeg: true,
        chromaSubsampling: '4:2:0',
      });

    return transform as any as Transform;
  }

  private createThumbnailTransform(): Transform {
    return sharp({
      failOnError: false,
    })
      .resize(this.options.thumbnailSize, this.options.thumbnailSize, {
        fit: 'cover',
        position: 'attention', // Smart crop
      })
      .jpeg({
        quality: 80,
        mozjpeg: true,
      }) as any as Transform;
  }

  private getExtension(filename: string, mimeType: string): string {
    const extFromName = filename.includes('.') 
      ? '.' + filename.split('.').pop()?.toLowerCase() 
      : '';
    
    if (extFromName) return extFromName;

    const mimeToExt: Record<string, string> = {
      'image/jpeg': '.jpg',
      'image/png': '.png',
      'image/gif': '.gif',
      'image/webp': '.webp',
      'image/avif': '.avif',
      'image/tiff': '.tiff',
      'image/bmp': '.bmp',
    };

    return mimeToExt[mimeType] || '.jpg';
  }

  private getOutputExtension(originalExt: string): string {
    if (this.options.outputFormat === 'original') {
      // Keep original format for lossless formats
      if (['.png', '.gif', '.webp'].includes(originalExt)) {
        return originalExt;
      }
      return '.jpg';
    }
    return '.' + this.options.outputFormat;
  }
}

