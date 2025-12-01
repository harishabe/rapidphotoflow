import { apiService } from "@/lib/api/api-service";

export interface CLIPClassification {
  id: string;
  photoId: string;
  category: string;
  confidence: number;
  tags: string[];
  description: string;
  processingTimeMs: number;
}

export interface CLIPClassificationStats {
  total: number;
  byCategory: Record<string, number>;
  avgConfidence: number;
  avgProcessingTime: number;
}

export interface CLIPBatchResult {
  results: Array<{
    photoId: string;
    category: string;
    confidence: number;
  }>;
  errors: Array<{
    photoId: string;
    error: string;
  }>;
  total: number;
  successful: number;
  failed: number;
}

/**
 * Classify a single photo using CLIP
 */
export async function classifyPhotoWithCLIP(photoId: string): Promise<{
  classification: CLIPClassification;
  organization: {
    category: string;
    newPath: string;
  } | null;
}> {
  const response = await apiService.post<{
    success: boolean;
    data: {
      classification: CLIPClassification;
      organization: {
        category: string;
        newPath: string;
      } | null;
    };
  }>(`/v1/clip-classify/photo/${photoId}`);
  return response.data.data;
}

/**
 * Classify multiple photos using CLIP
 */
export async function classifyBatchWithCLIP(photoIds: string[]): Promise<CLIPBatchResult> {
  const response = await apiService.post<{
    success: boolean;
    data: CLIPBatchResult;
  }>('/v1/clip-classify/batch', { photoIds }, {
    timeout: 300000, // 5 minutes timeout
  });
  return response.data.data;
}

/**
 * Get CLIP classification statistics
 */
export async function getCLIPStats(): Promise<CLIPClassificationStats> {
  const response = await apiService.get<{
    success: boolean;
    data: CLIPClassificationStats;
  }>('/v1/clip-classify/stats');
  return response.data.data;
}

/**
 * Classify all images in user's upload folder
 */
export async function classifyFolderWithCLIP(): Promise<{
  processed: number;
  organized: number;
  errors: Array<{ file: string; error: string }>;
  classifications: Array<{ file: string; category: string; confidence: number }>;
}> {
  const response = await apiService.post<{
    success: boolean;
    message: string;
    data: {
      processed: number;
      organized: number;
      errors: Array<{ file: string; error: string }>;
      classifications: Array<{ file: string; category: string; confidence: number }>;
    };
  }>('/v1/clip-classify/classify-folder', {}, {
    timeout: 600000, // 10 minutes timeout for large folders
  });
  return response.data.data;
}

/**
 * Get photos by CLIP classification category
 */
export async function getPhotosByCLIPCategory(
  category: string,
  page: number = 1,
  limit: number = 24
): Promise<{
  photos: Array<{
    id: string;
    filename: string;
    originalName: string;
    originalUrl: string;
    optimizedUrl?: string;
    thumbnailUrl?: string;
    width?: number;
    height?: number;
    size: number;
    createdAt: string;
  }>;
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}> {
  const response = await apiService.get<{
    success: boolean;
    data: Array<{
      id: string;
      filename: string;
      originalName: string;
      originalUrl: string;
      optimizedUrl?: string;
      thumbnailUrl?: string;
      width?: number;
      height?: number;
      size: number;
      createdAt: string;
    }>;
    pagination: {
      page: number;
      limit: number;
      total: number;
      totalPages: number;
    };
  }>(`/v1/clip-classify/photos-by-category/${category}?page=${page}&limit=${limit}`);
  return {
    photos: response.data.data,
    pagination: response.data.pagination,
  };
}

