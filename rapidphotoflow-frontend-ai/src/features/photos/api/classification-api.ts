import { apiService } from "@/lib/api/api-service";
import type {
  ClassificationResult,
  ClassificationStats,
  OrganizeStats,
  FolderStructure,
} from "../model/api/classification-api.types";

// Re-export types for backward compatibility
export type {
  ClassificationResult,
  ClassificationStats,
  OrganizeStats,
  FolderStructure,
} from "../model/api/classification-api.types";

// Classification APIs

/**
 * Classify a single photo
 */
export async function classifyPhoto(photoId: string, sync: boolean = true) {
    const response = await apiService.post<{ success: boolean; data: ClassificationResult }>(
        '/v1/classification/classify',
        { photoId, sync },
        { timeout: 300000 } // 5 minutes timeout for AI processing
    );
    return response.data.data;
}

/**
 * Classify multiple photos
 */
export async function classifyBatch(photoIds: string[]) {
    const response = await apiService.post<{
        success: boolean;
        data: { queued: number; skipped: number; classifications: ClassificationResult[] }
    }>(
        '/v1/classification/batch',
        { photoIds },
        { timeout: 300000 } // 5 minutes timeout
    );
    return response.data.data;
}

/**
 * Classify all unclassified photos
 */
export async function classifyAll() {
    const response = await apiService.post<{
        success: boolean;
        data: { queued: number; alreadyClassified: number }
    }>(
        '/v1/classification/classify-all',
        {},
        { timeout: 300000 } // 5 minutes timeout
    );
    return response.data.data;
}

/**
 * Get classification statistics
 */
export async function getClassificationStats() {
    const response = await apiService.get<{ success: boolean; data: ClassificationStats }>(
        '/v1/classification/stats'
    );
    return response.data.data;
}

/**
 * Get photos by category
 */
export async function getPhotosByCategory(category: string, page: number = 1, limit: number = 20) {
    const response = await apiService.get<{
        success: boolean;
        data: any[];
        pagination: { page: number; limit: number; total: number; totalPages: number };
    }>(
        `/v1/classification/by-category/${category}?page=${page}&limit=${limit}`
    );
    return response.data;
}

/**
 * Get available categories
 */
export async function getCategories() {
    const response = await apiService.get<{ success: boolean; data: string[] }>(
        '/v1/classification/categories'
    );
    return response.data.data;
}

// File Organization APIs

/**
 * Organize a single photo into its category folder
 */
export async function organizePhoto(photoId: string) {
    const response = await apiService.post<{
        success: boolean;
        data: {
            photoId: string;
            filename: string;
            category: string;
            oldPath: string;
            newPath: string;
            success: boolean;
            error?: string;
        }
    }>(
        '/v1/organize/photo',
        { photoId }
    );
    return response.data.data;
}

/**
 * Organize multiple photos
 */
export async function organizePhotos(photoIds: string[]) {
    const response = await apiService.post<{
        success: boolean;
        data: { results: any[]; stats: OrganizeStats }
    }>(
        '/v1/organize/photos',
        { photoIds },
        { timeout: 300000 } // 5 minutes timeout
    );
    return response.data.data;
}

/**
 * Organize all classified photos
 */
export async function organizeAll() {
    const response = await apiService.post<{ success: boolean; data: OrganizeStats }>(
        '/v1/organize/all',
        {},
        { timeout: 300000 } // 5 minutes timeout
    );
    return response.data.data;
}

/**
 * Organize photos by category
 */
export async function organizeByCategory(category: string) {
    const response = await apiService.post<{ success: boolean; data: OrganizeStats }>(
        '/v1/organize/by-category',
        { category },
        { timeout: 300000 } // 5 minutes timeout
    );
    return response.data.data;
}

/**
 * Get folder structure
 */
export async function getFolderStructure() {
    const response = await apiService.get<{ success: boolean; data: FolderStructure }>(
        '/v1/organize/structure'
    );
    return response.data.data;
}

/**
 * Classify and organize photos in one step
 */
export async function classifyAndOrganize(photoIds?: string[]) {
    const response = await apiService.post<{
        success: boolean;
        data: {
            classification: any;
            organization: OrganizeStats;
        }
    }>(
        '/v1/organize/classify-and-organize',
        photoIds ? { photoIds } : {},
        { timeout: 600000 } // 10 minutes timeout for combined operation
    );
    return response.data.data;
}
