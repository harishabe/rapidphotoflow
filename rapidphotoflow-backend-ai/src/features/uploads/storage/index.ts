import { StorageProvider, StorageConfig } from './storage.interface.js';
import { LocalStorageProvider } from './local-storage.js';
import { S3StorageProvider } from './s3-storage.js';

export * from './storage.interface.js';
export * from './local-storage.js';
export * from './s3-storage.js';

export function createStorageProvider(config: StorageConfig): StorageProvider {
  if (config.type === 's3' && config.s3) {
    return new S3StorageProvider(config.s3);
  }
  
  return new LocalStorageProvider(config.basePath || './uploads');
}

// Default storage instance
let storageInstance: StorageProvider | null = null;

export function getStorage(): StorageProvider {
  if (!storageInstance) {
    const storageType = process.env.STORAGE_TYPE || 'local';
    
    if (storageType === 's3') {
      storageInstance = new S3StorageProvider({
        bucket: process.env.S3_BUCKET || '',
        region: process.env.S3_REGION || 'us-east-1',
        accessKeyId: process.env.AWS_ACCESS_KEY_ID,
        secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
      });
    } else {
      const localStorage = new LocalStorageProvider(
        process.env.UPLOAD_PATH || './uploads',
        process.env.UPLOAD_BASE_URL || '/uploads'
      );
      // Initialize directories
      localStorage.initialize().catch(console.error);
      storageInstance = localStorage;
    }
  }
  
  return storageInstance;
}

