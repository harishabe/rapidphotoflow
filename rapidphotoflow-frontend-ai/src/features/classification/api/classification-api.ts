import { apiService } from "@/lib/api/api-service";
import type {
  Classification,
  ClassificationStats,
  QueueStats,
  CostEstimate,
} from "../model/api/classification-api.types";
import type { EventCategory } from "../enum/EventCategory";

// Re-export types for backward compatibility
export type { EventCategory } from "../enum/EventCategory";
export { EVENT_CATEGORIES, CATEGORY_INFO } from "../enum/EventCategory";
export type {
  Classification,
  ClassificationStats,
  QueueStats,
  CostEstimate,
} from "../model/api/classification-api.types";

// Export organization types
export type { OrganizeResult, OrganizeStats, FolderStructure };

/**
 * Classify a single photo
 */
export async function classifyPhoto(
  photoId: string,
  options: { model?: string; sync?: boolean } = {}
): Promise<Classification> {
  const response = await apiService.post<{
    success: boolean;
    data: Classification;
  }>('/v1/classification/classify', {
    photoId,
    model: options.model || 'gpt-4o',
    sync: options.sync || false,
  }, {
    timeout: 120000, // 2 minutes timeout for AI processing
  });
  return response.data.data;
}

/**
 * Classify multiple photos
 */
export async function classifyBatch(
  photoIds: string[],
  options: { model?: string } = {}
): Promise<{ queued: number; skipped: number; classifications: Classification[] }> {
  const response = await apiService.post<{
    success: boolean;
    data: { queued: number; skipped: number; classifications: Classification[] };
  }>('/v1/classification/batch', {
    photoIds,
    model: options.model || 'gpt-4o',
  }, {
    timeout: 120000, // 2 minutes timeout for batch processing
  });
  return response.data.data;
}

/**
 * Classify all unclassified photos
 */
export async function classifyAll(
  options: { model?: string } = {}
): Promise<{ queued: number; alreadyClassified: number }> {
  const response = await apiService.post<{
    success: boolean;
    data: { queued: number; alreadyClassified: number };
  }>('/v1/classification/classify-all', {
    model: options.model || 'gpt-4o',
  }, {
    timeout: 120000, // 2 minutes timeout for bulk processing
  });
  return response.data.data;
}

/**
 * Get classification for a photo
 */
export async function getClassification(photoId: string): Promise<Classification | null> {
  try {
    const response = await apiService.get<{
      success: boolean;
      data: Classification;
    }>(`/v1/classification/${photoId}`);
    return response.data.data;
  } catch (error: any) {
    if (error.status === 404) return null;
    throw error;
  }
}

/**
 * Get user's classifications
 */
export async function getMyClassifications(
  options: { status?: string; category?: string; page?: number; limit?: number } = {}
): Promise<{
  classifications: Classification[];
  pagination: { page: number; limit: number; total: number; totalPages: number };
}> {
  const params = new URLSearchParams();
  if (options.status) params.set('status', options.status);
  if (options.category) params.set('category', options.category);
  if (options.page) params.set('page', String(options.page));
  if (options.limit) params.set('limit', String(options.limit));

  const response = await apiService.get<{
    success: boolean;
    data: Classification[];
    pagination: { page: number; limit: number; total: number; totalPages: number };
  }>(`/v1/classification/my-classifications?${params}`);

  return {
    classifications: response.data.data,
    pagination: response.data.pagination,
  };
}

/**
 * Get classification statistics
 */
export async function getClassificationStats(): Promise<ClassificationStats> {
  const response = await apiService.get<{
    success: boolean;
    data: ClassificationStats;
  }>('/v1/classification/stats');
  return response.data.data;
}

/**
 * Get queue statistics
 */
export async function getQueueStats(): Promise<QueueStats> {
  const response = await apiService.get<{
    success: boolean;
    data: QueueStats;
  }>('/v1/classification/queue-stats');
  return response.data.data;
}

/**
 * Get cost estimate
 */
export async function getCostEstimate(count: number, model: string = 'gpt-4o'): Promise<CostEstimate> {
  const response = await apiService.get<{
    success: boolean;
    data: CostEstimate;
  }>(`/v1/classification/estimate-cost?count=${count}&model=${model}`);
  return response.data.data;
}

/**
 * Retry failed classification
 */
export async function retryClassification(photoId: string): Promise<Classification> {
  const response = await apiService.post<{
    success: boolean;
    data: Classification;
  }>(`/v1/classification/retry/${photoId}`);
  return response.data.data;
}

/**
 * Get available categories
 */
export async function getCategories(): Promise<EventCategory[]> {
  const response = await apiService.get<{
    success: boolean;
    data: EventCategory[];
  }>('/v1/classification/categories');
  return response.data.data;
}

// File Organization APIs

export interface OrganizeResult {
  photoId: string;
  filename: string;
  category: string;
  oldPath: string;
  newPath: string;
  success: boolean;
  error?: string;
}

export interface OrganizeStats {
  total: number;
  organized: number;
  failed: number;
  skipped: number;
  byCategory: Record<EventCategory, number>;
}

export interface FolderStructure {
  categories: Array<{
    category: string;
    count: number;
    path: string;
  }>;
  unorganized: number;
}

/**
 * Organize a single photo into its category folder
 */
export async function organizePhoto(photoId: string): Promise<OrganizeResult> {
  const response = await apiService.post<{
    success: boolean;
    data: OrganizeResult;
  }>('/v1/organize/photo', { photoId });
  return response.data.data;
}

/**
 * Organize multiple photos
 */
export async function organizePhotos(photoIds: string[]): Promise<{ results: OrganizeResult[]; stats: OrganizeStats }> {
  const response = await apiService.post<{
    success: boolean;
    data: { results: OrganizeResult[]; stats: OrganizeStats };
  }>('/v1/organize/photos', { photoIds }, {
    timeout: 300000, // 5 minutes timeout
  });
  return response.data.data;
}

/**
 * Organize all classified photos
 */
export async function organizeAll(): Promise<OrganizeStats> {
  const response = await apiService.post<{
    success: boolean;
    data: OrganizeStats;
  }>('/v1/organize/all', {}, {
    timeout: 300000, // 5 minutes timeout
  });
  return response.data.data;
}

/**
 * Organize photos by category
 */
export async function organizeByCategory(category: EventCategory): Promise<OrganizeStats> {
  const response = await apiService.post<{
    success: boolean;
    data: OrganizeStats;
  }>('/v1/organize/by-category', { category }, {
    timeout: 300000, // 5 minutes timeout
  });
  return response.data.data;
}

/**
 * Get folder structure
 */
export async function getFolderStructure(): Promise<FolderStructure> {
  const response = await apiService.get<{
    success: boolean;
    data: FolderStructure;
  }>('/v1/organize/structure');
  return response.data.data;
}

/**
 * Organize unclassified photos to default "AI classify" folder
 */
export async function organizeUnclassified(): Promise<OrganizeStats> {
  const response = await apiService.post<{
    success: boolean;
    data: OrganizeStats;
  }>('/v1/organize/unclassified', {}, {
    timeout: 300000, // 5 minutes timeout
  });
  return response.data.data;
}

/**
 * Classify and organize photos in one step
 */
export async function classifyAndOrganize(photoIds?: string[]): Promise<{
  classification: { queued: number; alreadyClassified: number };
  organization: OrganizeStats;
}> {
  const response = await apiService.post<{
    success: boolean;
    data: {
      classification: { queued: number; alreadyClassified: number };
      organization: OrganizeStats;
    };
  }>('/v1/organize/classify-and-organize', photoIds ? { photoIds } : {}, {
    timeout: 600000, // 10 minutes timeout for combined operation
  });
  return response.data.data;
}

