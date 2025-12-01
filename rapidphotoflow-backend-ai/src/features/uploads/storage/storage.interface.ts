import { Readable, Writable } from 'stream';

export interface StorageConfig {
  type: 'local' | 's3';
  basePath?: string;
  s3?: {
    bucket: string;
    region: string;
    accessKeyId?: string;
    secretAccessKey?: string;
  };
}

export interface UploadResult {
  key: string;
  path: string;
  size: number;
  url: string;
}

export interface StorageProvider {
  /**
   * Get a writable stream for storing a file
   */
  getWriteStream(key: string): Promise<{
    stream: Writable;
    promise: Promise<UploadResult>;
  }>;

  /**
   * Get a readable stream for a file
   */
  getReadStream(key: string): Promise<Readable>;

  /**
   * Delete a file
   */
  delete(key: string): Promise<void>;

  /**
   * Check if file exists
   */
  exists(key: string): Promise<boolean>;

  /**
   * Get file metadata
   */
  getMetadata(key: string): Promise<{
    size: number;
    lastModified: Date;
    contentType?: string;
  }>;

  /**
   * Get public URL for a file
   */
  getUrl(key: string): string;
}

