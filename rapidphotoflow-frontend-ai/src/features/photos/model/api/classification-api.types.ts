/**
 * API response interfaces for classification API
 */

export interface ClassificationResult {
  id: string;
  photoId: string;
  category: string;
  confidence: number;
  tags: string[];
  description?: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
}

export interface ClassificationStats {
  total: number;
  pending: number;
  processing: number;
  completed: number;
  failed: number;
  byCategory: Record<string, number>;
  avgConfidence: number;
  avgProcessingTime: number;
}

export interface OrganizeStats {
  total: number;
  organized: number;
  failed: number;
  skipped: number;
  byCategory: Record<string, number>;
}

export interface FolderStructure {
  categories: Array<{
    category: string;
    count: number;
    path: string;
  }>;
  unorganized: number;
}

