/**
 * API response interfaces for upload API
 */

export interface UploadedImage {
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
  };
  metadata: {
    format: string;
    width: number;
    height: number;
    space: string;
    channels: number;
    hasAlpha: boolean;
  };
  processingTime: number;
}

export interface BatchUploadResult {
  batchId: string;
  totalFiles: number;
  completed: number;
  failed: number;
  processingTimeMs: number;
  results: UploadedImage[];
  errors: Array<{ filename: string; error: string }>;
}

export interface UploadProgress {
  loaded: number;
  total: number;
  percentage: number;
}

export interface QueueStats {
  queued: number;
  processing: number;
  completed: number;
  failed: number;
  totalProcessed: number;
  avgProcessingTime: number;
  throughput: number;
  queueSize: number;
  activeCount: number;
  pendingCount: number;
}

