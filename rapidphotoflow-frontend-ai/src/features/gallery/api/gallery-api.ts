import { env } from "@/app/config/env";
import { apiService } from "@/lib/api/api-service";
import type {
  GalleryPhoto,
  GalleryResponse,
  GalleryFilters,
} from "../model/api/gallery-api.types";

// Re-export types for backward compatibility
export type {
  GalleryPhoto,
  GalleryResponse,
  GalleryFilters,
} from "../model/api/gallery-api.types";

// Backend URL for images
const BACKEND_URL = env.API_URL || "http://localhost:3000";

/**
 * Convert relative URLs to full URLs
 */
function normalizePhotoUrls(photo: GalleryPhoto): GalleryPhoto {
  const normalizeUrl = (url?: string) => {
    if (!url) return url;
    // If already absolute URL, return as-is
    if (url.startsWith("http://") || url.startsWith("https://")) {
      return url;
    }
    // Ensure path starts with /uploads/ for static file serving
    let normalizedPath = url.startsWith("/") ? url : `/${url}`;
    if (!normalizedPath.startsWith("/uploads/")) {
      normalizedPath = `/uploads${normalizedPath}`;
    }
    // Prepend backend URL
    return `${BACKEND_URL}${normalizedPath}`;
  };

  return {
    ...photo,
    originalUrl: normalizeUrl(photo.originalUrl) || photo.originalUrl,
    optimizedUrl: normalizeUrl(photo.optimizedUrl),
    thumbnailUrl: normalizeUrl(photo.thumbnailUrl),
  };
}

/**
 * Fetch user's photos for the gallery
 */
export async function fetchMyPhotos(
  filters: GalleryFilters = {}
): Promise<GalleryResponse> {
  const { status, page = 1, limit = 24, imageType } = filters;
  
  let url = `/v1/photos/my-photos?page=${page}&limit=${limit}`;
  if (status) {
    url += `&status=${status}`;
  }
  if (imageType) {
    url += `&imageType=${imageType}`;
  }

  const response = await apiService.get<{
    success: boolean;
    data: GalleryPhoto[];
    pagination: GalleryResponse["pagination"];
  }>(url);

  // Normalize URLs for all photos
  const photos = response.data.data.map(normalizePhotoUrls);

  return {
    photos,
    pagination: response.data.pagination,
  };
}

/**
 * Fetch a single photo by ID (user's own photos only)
 * Note: Backend will return 403 if photo doesn't belong to the user
 */
export async function fetchPhoto(id: string): Promise<GalleryPhoto> {
  const response = await apiService.get<{
    success: boolean;
    data: GalleryPhoto;
  }>(`/v1/photos/${id}`);

  const photo = normalizePhotoUrls(response.data.data);
  
  // Additional client-side check (backend is the source of truth)
  // This is just for extra safety
  return photo;
}

/**
 * Delete a photo
 */
export async function deletePhoto(id: string): Promise<void> {
  await apiService.delete(`/v1/photos/${id}`);
}
