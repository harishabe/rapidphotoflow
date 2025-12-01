import { 
  Photo, 
  ProcessingQueueItem, 
  PhotoFilters,
  PersonFilterOption,
  LocationFilterOption,
  EventFilterOption,
  UploadProgress
} from "../model/photo.model";

// Generic API response wrapper
export interface ApiResponseWrapper<T> {
  data: T;
  message: string | null;
  responseType: number;
}

// Upload response
export interface UploadPhotoResponse {
  photoId: string;
  uploadUrl?: string;
  message: string;
}

export interface BulkUploadResponse {
  uploads: UploadProgress[];
  totalSuccessful: number;
  totalFailed: number;
}

// Photos list response with pagination
export interface PhotosListResponse {
  photos: Photo[];
  pagination: {
    page: number;
    pageSize: number;
    totalItems: number;
    totalPages: number;
  };
}

// Processing queue response
export interface ProcessingQueueResponse {
  items: ProcessingQueueItem[];
  summary: {
    queued: number;
    processing: number;
    completed: number;
    failed: number;
  };
}

// Filter options response
export interface FilterOptionsResponse {
  people: PersonFilterOption[];
  locations: LocationFilterOption[];
  events: EventFilterOption[];
}

// Photo review action
export interface ReviewPhotoRequest {
  photoId: string;
  action: "approve" | "reject";
  notes?: string;
  rating?: number;
}

export interface ReviewPhotoResponse {
  photoId: string;
  status: string;
  message: string;
}

// Bulk actions
export interface BulkPhotoActionRequest {
  photoIds: string[];
  action: "approve" | "reject" | "delete" | "reprocess";
  notes?: string;
}

export interface BulkPhotoActionResponse {
  successful: string[];
  failed: { photoId: string; error: string }[];
  message: string;
}

// Photo update request
export interface UpdatePhotoRequest {
  eventType?: string;
  tags?: string[];
  rating?: number;
  isFavorite?: boolean;
  notes?: string;
}

// API response types
export type UploadPhotoApiResponse = ApiResponseWrapper<UploadPhotoResponse>;
export type BulkUploadApiResponse = ApiResponseWrapper<BulkUploadResponse>;
export type PhotosListApiResponse = ApiResponseWrapper<PhotosListResponse>;
export type ProcessingQueueApiResponse = ApiResponseWrapper<ProcessingQueueResponse>;
export type FilterOptionsApiResponse = ApiResponseWrapper<FilterOptionsResponse>;
export type ReviewPhotoApiResponse = ApiResponseWrapper<ReviewPhotoResponse>;
export type BulkPhotoActionApiResponse = ApiResponseWrapper<BulkPhotoActionResponse>;
export type PhotoApiResponse = ApiResponseWrapper<Photo>;

