/**
 * API response interfaces for classification API
 */

import type { EventCategory } from "../../enum/EventCategory";
import type { ClassificationStatus } from "../../enum/ClassificationStatus";

export interface Classification {
  id: string;
  photoId: string;
  status: ClassificationStatus;
  category?: EventCategory;
  confidence?: number;
  tags?: string[];
  description?: string;
  objects?: string[];
  colors?: string[];
  mood?: string;
  aiModel: string;
  processingTimeMs?: number;
  retryCount: number;
  error?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ClassificationStats {
  total: number;
  pending: number;
  processing: number;
  completed: number;
  failed: number;
  byCategory: Record<EventCategory, number>;
  avgConfidence: number;
  avgProcessingTime: number;
}

export interface QueueStats {
  waiting: number;
  active: number;
  completed: number;
  failed: number;
  delayed: number;
  paused: boolean;
}

export interface CostEstimate {
  inputTokens: number;
  outputTokens: number;
  estimatedCost: number;
}

