/**
 * API response interfaces for dashboard API
 */

import type { ActivityStatus } from "../../enum/ActivityStatus";

export interface DashboardStats {
  total: number;
  processed: number;
  storageUsed: number; // in bytes
  thisMonth: number;
  pending: number;
  processing: number;
  completed: number;
  failed: number;
}

export interface QueueStatus {
  pending: number;
  processing: number;
  completed: number;
  failed: number;
  total: number;
}

export interface RecentActivity {
  id: string;
  filename: string;
  originalName: string;
  originalUrl: string;
  thumbnailUrl?: string;
  optimizedUrl?: string;
  status: ActivityStatus;
  size: number;
  width?: number;
  height?: number;
  createdAt: string;
  updatedAt: string;
  uploadTimeMs: number;
  processingTimeMs: number;
  classification?: {
    id: string;
    status: string;
    category?: string;
    confidence?: number;
    createdAt: string;
  } | null;
}

