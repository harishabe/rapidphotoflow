import { 
  S3Client, 
  GetObjectCommand, 
  DeleteObjectCommand,
  HeadObjectCommand 
} from '@aws-sdk/client-s3';
import { Upload } from '@aws-sdk/lib-storage';
import { Readable, PassThrough } from 'stream';
import { StorageProvider, UploadResult } from './storage.interface.js';

export interface S3Config {
  bucket: string;
  region: string;
  accessKeyId?: string;
  secretAccessKey?: string;
  endpoint?: string;
}

export class S3StorageProvider implements StorageProvider {
  private client: S3Client;
  private bucket: string;
  private baseUrl: string;

  constructor(config: S3Config) {
    this.bucket = config.bucket;
    this.baseUrl = config.endpoint 
      ? `${config.endpoint}/${config.bucket}`
      : `https://${config.bucket}.s3.${config.region}.amazonaws.com`;

    this.client = new S3Client({
      region: config.region,
      ...(config.accessKeyId && config.secretAccessKey && {
        credentials: {
          accessKeyId: config.accessKeyId,
          secretAccessKey: config.secretAccessKey,
        },
      }),
      ...(config.endpoint && { endpoint: config.endpoint }),
    });
  }

  async getWriteStream(key: string): Promise<{
    stream: PassThrough;
    promise: Promise<UploadResult>;
  }> {
    const passThrough = new PassThrough({
      highWaterMark: 1024 * 1024 * 5, // 5MB - S3 multipart minimum
    });

    let totalSize = 0;
    passThrough.on('data', (chunk) => {
      totalSize += chunk.length;
    });

    const upload = new Upload({
      client: this.client,
      params: {
        Bucket: this.bucket,
        Key: key,
        Body: passThrough,
        ContentType: this.getContentType(key),
      },
      queueSize: 4, // Concurrent upload parts
      partSize: 1024 * 1024 * 10, // 10MB parts
      leavePartsOnError: false,
    });

    const promise = upload.done().then(() => ({
      key,
      path: `s3://${this.bucket}/${key}`,
      size: totalSize,
      url: this.getUrl(key),
    }));

    return { stream: passThrough, promise };
  }

  async getReadStream(key: string): Promise<Readable> {
    const command = new GetObjectCommand({
      Bucket: this.bucket,
      Key: key,
    });

    const response = await this.client.send(command);
    return response.Body as Readable;
  }

  async delete(key: string): Promise<void> {
    const command = new DeleteObjectCommand({
      Bucket: this.bucket,
      Key: key,
    });
    await this.client.send(command);
  }

  async exists(key: string): Promise<boolean> {
    try {
      const command = new HeadObjectCommand({
        Bucket: this.bucket,
        Key: key,
      });
      await this.client.send(command);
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
    const command = new HeadObjectCommand({
      Bucket: this.bucket,
      Key: key,
    });
    const response = await this.client.send(command);
    return {
      size: response.ContentLength || 0,
      lastModified: response.LastModified || new Date(),
      contentType: response.ContentType,
    };
  }

  getUrl(key: string): string {
    return `${this.baseUrl}/${key}`;
  }

  private getContentType(key: string): string {
    const ext = key.split('.').pop()?.toLowerCase();
    const types: Record<string, string> = {
      jpg: 'image/jpeg',
      jpeg: 'image/jpeg',
      png: 'image/png',
      gif: 'image/gif',
      webp: 'image/webp',
      avif: 'image/avif',
      tiff: 'image/tiff',
      bmp: 'image/bmp',
    };
    return types[ext || ''] || 'application/octet-stream';
  }
}

