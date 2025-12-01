import { apiService } from "@/lib/api/api-service";
import { env } from "@/app/config/env";
import type {
  DashboardStats,
  QueueStatus,
  RecentActivity,
} from "../model/api/dashboard-api.types";

const BACKEND_URL = env.API_URL || "http://localhost:3000";

/**
 * Normalize URL for display
 */
const normalizeUrl = (url?: string) => {
  if (!url) return url;
  if (url.startsWith("http://") || url.startsWith("https://")) {
    return url;
  }
  // Ensure path starts with /uploads/ for static file serving
  let normalizedPath = url.startsWith("/") ? url : `/${url}`;
  if (!normalizedPath.startsWith("/uploads/")) {
    normalizedPath = `/uploads${normalizedPath}`;
  }
  return `${BACKEND_URL}${normalizedPath}`;
};

// Re-export types for backward compatibility
export type {
  DashboardStats,
  QueueStatus,
  RecentActivity,
} from "../model/api/dashboard-api.types";

/**
 * Fetch dashboard statistics
 */
export async function fetchDashboardStats(): Promise<DashboardStats> {
  // Get queue status which includes total, pending, processing, completed, failed
  const queueResponse = await apiService.get<{
    success: boolean;
    data: QueueStatus;
  }>('/v1/photos/processing-queue');

  const queueData = queueResponse.data.data;

  // Get storage used from backend (more accurate than client-side calculation)
  const storageResponse = await apiService.get<{
    success: boolean;
    data: { storageUsed: number };
  }>('/v1/photos/storage-used');

  const storageUsed = storageResponse.data.data?.storageUsed || 0;

  // Fetch photos to calculate this month count
  // We'll fetch multiple pages if needed, but start with a reasonable limit
  let allPhotos: Array<{ createdAt: string }> = [];
  let page = 1;
  const limit = 100;
  let hasMore = true;
  let totalPhotos = queueData.total;

  // Fetch photos in batches to calculate this month count
  while (hasMore && page <= 10) { // Limit to 10 pages (1000 photos max) to avoid too many requests
    const photosResponse = await apiService.get<{
      success: boolean;
      data: Array<{
        id: string;
        createdAt: string;
        [key: string]: any; // Allow other properties
      }>;
      pagination: {
        total: number;
        page: number;
        totalPages: number;
      };
    }>(`/v1/photos/my-photos?page=${page}&limit=${limit}`);

    const photos = photosResponse.data.data || [];
    // Extract only createdAt for our calculations
    allPhotos = [...allPhotos, ...photos.map(p => ({ createdAt: p.createdAt }))];
    
    totalPhotos = photosResponse.data.pagination?.total || totalPhotos;
    hasMore = page < (photosResponse.data.pagination?.totalPages || 1);
    page++;
  }

  // Calculate photos uploaded this month
  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const thisMonth = allPhotos.filter(
    (photo) => new Date(photo.createdAt) >= startOfMonth
  ).length;

  return {
    total: totalPhotos,
    processed: queueData.completed,
    storageUsed: Number(storageUsed) || 0, // Ensure it's a number
    thisMonth,
    pending: queueData.pending,
    processing: queueData.processing,
    completed: queueData.completed,
    failed: queueData.failed,
  };
}


/**
 * Fetch recent activity (recent photo uploads)
 */
export async function fetchRecentActivity(limit: number = 10): Promise<RecentActivity[]> {
  try {
    const response = await apiService.get<{
      success: boolean;
      data: RecentActivity[];
    }>(`/v1/photos/recent-activity?limit=${limit}`);

    const activities = response.data.data || [];
    
    // Filter out any invalid entries and normalize URLs
    const validActivities = activities
      .filter((activity: any) => 
        activity && 
        activity.id && 
        (activity.originalName || activity.filename) &&
        typeof activity.id === 'string' &&
        activity.id.trim() !== ''
      )
      .map((activity: any) => ({
        ...activity,
        // Normalize URLs for display
        originalUrl: normalizeUrl(activity.originalUrl),
        thumbnailUrl: normalizeUrl(activity.thumbnailUrl),
        optimizedUrl: normalizeUrl(activity.optimizedUrl),
        // Ensure we have a display name
        originalName: activity.originalName || activity.filename || 'Unknown',
      }));
    
    console.log('[fetchRecentActivity] Received activities:', {
      total: activities.length,
      valid: validActivities.length,
      sample: validActivities[0],
    });
    
    return validActivities;
  } catch (error) {
    console.error('[fetchRecentActivity] Error fetching recent activity:', error);
    return [];
  }
}

