import { apiService } from "@/lib/api/api-service";
import {
  PhotosListApiResponse,
  PhotosListResponse,
  ProcessingQueueApiResponse,
  ProcessingQueueResponse,
  FilterOptionsApiResponse,
  FilterOptionsResponse,
  ReviewPhotoRequest,
  ReviewPhotoApiResponse,
  ReviewPhotoResponse,
  BulkPhotoActionRequest,
  BulkPhotoActionApiResponse,
  BulkPhotoActionResponse,
  UpdatePhotoRequest,
  PhotoApiResponse,
  UploadPhotoApiResponse,
  UploadPhotoResponse,
} from "../model/api/photo-api.model";
import type { Photo, PhotoFilters } from "../model/photo.model";

// Build query string from filters
function buildFilterQuery(filters?: PhotoFilters): string {
  if (!filters) return "";

  const params = new URLSearchParams();

  if (filters.people?.length) {
    params.set("people", filters.people.join(","));
  }
  if (filters.locations?.length) {
    params.set("locations", filters.locations.join(","));
  }
  if (filters.events?.length) {
    params.set("events", filters.events.join(","));
  }
  if (filters.status?.length) {
    params.set("status", filters.status.join(","));
  }
  if (filters.dateRange?.from) {
    params.set("dateFrom", filters.dateRange.from);
  }
  if (filters.dateRange?.to) {
    params.set("dateTo", filters.dateRange.to);
  }
  if (filters.rating !== undefined) {
    params.set("rating", String(filters.rating));
  }
  if (filters.favorites !== undefined) {
    params.set("favorites", String(filters.favorites));
  }
  if (filters.searchQuery) {
    params.set("search", filters.searchQuery);
  }

  const queryString = params.toString();
  return queryString ? `&${queryString}` : "";
}

// Fetch photos with pagination and filters (user's own photos only)
export async function fetchPhotos(
  page: number = 1,
  pageSize: number = 20,
  filters?: PhotoFilters
): Promise<PhotosListResponse> {
  const filterQuery = buildFilterQuery(filters);
  // Use my-photos endpoint to ensure user can only see their own photos
  const statusFilter = filters?.status?.length ? `&status=${filters.status[0]}` : '';
  const response = await apiService.get<PhotosListApiResponse>(
    `/v1/photos/my-photos?page=${page}&limit=${pageSize}${statusFilter}${filterQuery}`
  );
  return response.data.data;
}

// Fetch single photo by ID (user's own photos only)
export async function fetchPhotoById(photoId: string): Promise<Photo> {
  const response = await apiService.get<PhotoApiResponse>(`/v1/photos/${photoId}`);
  return response.data.data;
}

// Fetch processing queue (user's own photos only)
export async function fetchProcessingQueue(): Promise<ProcessingQueueResponse> {
  const response = await apiService.get<ProcessingQueueApiResponse>("/v1/photos/processing-queue");
  return response.data.data;
}

// Fetch filter options (people, locations, events counts)
export async function fetchFilterOptions(): Promise<FilterOptionsResponse> {
  const response = await apiService.get<FilterOptionsApiResponse>("/photos/filter-options");
  return response.data.data;
}

// Upload photos
export async function uploadPhoto(file: File): Promise<UploadPhotoResponse> {
  const formData = new FormData();
  formData.append("file", file);

  const response = await apiService.post<UploadPhotoApiResponse>("/photos/upload", formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });
  return response.data.data;
}

// Review photo (approve/reject)
export async function reviewPhoto(request: ReviewPhotoRequest): Promise<ReviewPhotoResponse> {
  const response = await apiService.post<ReviewPhotoApiResponse>(
    `/photos/${request.photoId}/review`,
    request
  );
  return response.data.data;
}

// Bulk actions on photos
export async function bulkPhotoAction(request: BulkPhotoActionRequest): Promise<BulkPhotoActionResponse> {
  const response = await apiService.post<BulkPhotoActionApiResponse>(
    "/photos/bulk-action",
    request
  );
  return response.data.data;
}

// Update photo metadata
export async function updatePhoto(photoId: string, data: UpdatePhotoRequest): Promise<Photo> {
  const response = await apiService.patch<PhotoApiResponse>(`/photos/${photoId}`, data);
  return response.data.data;
}

// Toggle favorite status
export async function toggleFavorite(photoId: string, isFavorite: boolean): Promise<Photo> {
  return updatePhoto(photoId, { isFavorite });
}

// Delete photo (user's own photos only)
export async function deletePhoto(photoId: string): Promise<void> {
  await apiService.delete(`/v1/photos/${photoId}`);
}

// Delete multiple photos (user's own photos only)
export async function deleteBatch(ids: string[]): Promise<void> {
  await apiService.post("/v1/photos/batch-delete", { ids });
}

// Delete all photos (user's own photos only)
export async function deleteAll(): Promise<void> {
  await apiService.delete("/v1/photos/all");
}

// Retry failed processing
export async function retryProcessing(photoId: string): Promise<void> {
  await apiService.post(`/photos/${photoId}/retry-processing`);
}

