import { createReadStream, createWriteStream, promises as fs } from 'fs';
import { Readable, Writable } from 'stream';
import { pipeline } from 'stream/promises';
import path from 'path';
import { StorageProvider, UploadResult } from './storage.interface.js';

export class LocalStorageProvider implements StorageProvider {
  private basePath: string;
  private baseUrl: string;

  constructor(basePath: string = './uploads', baseUrl: string = '/uploads') {
    this.basePath = path.resolve(basePath);
    this.baseUrl = baseUrl;
  }

  async initialize(): Promise<void> {
    // Create base directory structure
    // Note: User-specific directories will be created on-demand during uploads
    // Structure: users/{userId}/YYYY/MM/{originals|optimized|thumbnails}/
    await fs.mkdir(this.basePath, { recursive: true });
  }

  async getWriteStream(key: string): Promise<{
    stream: Writable;
    promise: Promise<UploadResult>;
  }> {
    const filePath = path.join(this.basePath, key);
    const dir = path.dirname(filePath);
    
    // Ensure directory exists
    await fs.mkdir(dir, { recursive: true });

    let totalSize = 0;
    const writeStream = createWriteStream(filePath, {
      highWaterMark: 1024 * 1024, // 1MB buffer for better disk I/O
    });

    // Track bytes written
    const originalWrite = writeStream.write.bind(writeStream);
    writeStream.write = function(chunk: any, ...args: any[]) {
      totalSize += chunk.length;
      return originalWrite(chunk, ...args);
    } as any;

    const promise = new Promise<UploadResult>((resolve, reject) => {
      writeStream.on('finish', () => {
        resolve({
          key,
          path: filePath,
          size: totalSize,
          url: this.getUrl(key),
        });
      });
      writeStream.on('error', reject);
    });

    return { stream: writeStream, promise };
  }

  async getReadStream(key: string): Promise<Readable> {
    const filePath = path.join(this.basePath, key);
    
    // Check if file exists
    await fs.access(filePath);
    
    return createReadStream(filePath, {
      highWaterMark: 1024 * 1024, // 1MB chunks
    });
  }

  async delete(key: string): Promise<void> {
    const filePath = path.join(this.basePath, key);
    await fs.unlink(filePath).catch(() => {});
  }

  async exists(key: string): Promise<boolean> {
    const filePath = path.join(this.basePath, key);
    try {
      await fs.access(filePath);
      return true;
    } catch {
      return false;
    }
  }

  async getMetadata(key: string): Promise<{
    size: number;
    lastModified: Date;
    contentType?: string;
  }> {
    const filePath = path.join(this.basePath, key);
    const stats = await fs.stat(filePath);
    return {
      size: stats.size,
      lastModified: stats.mtime,
    };
  }

  getUrl(key: string): string {
    return `${this.baseUrl}/${key}`;
  }
}

