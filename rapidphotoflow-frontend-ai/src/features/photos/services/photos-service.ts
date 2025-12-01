import { useQuery, useMutation, useQueryClient, UseQueryResult, UseMutationResult } from "@tanstack/react-query";
import {
  fetchPhotos,
  fetchPhotoById,
  fetchProcessingQueue,
  fetchFilterOptions,
  uploadPhoto,
  reviewPhoto,
  bulkPhotoAction,
  updatePhoto,
  toggleFavorite,
  deletePhoto,
  retryProcessing,
} from "../api/photos-api";
import type {
  Photo,
  PhotoFilters,
  PhotosListResponse,
  ProcessingQueueResponse,
  FilterOptionsResponse,
  ReviewPhotoRequest,
  ReviewPhotoResponse,
  BulkPhotoActionRequest,
  BulkPhotoActionResponse,
  UpdatePhotoRequest,
  UploadPhotoResponse,
} from "../model/api/photo-api.model";
import type { Photo, PhotoFilters } from "../model/photo.model";

// Query keys
export const photoQueryKeys = {
  all: ["photos"] as const,
  lists: () => [...photoQueryKeys.all, "list"] as const,
  list: (page: number, pageSize: number, filters?: PhotoFilters) => 
    [...photoQueryKeys.lists(), { page, pageSize, filters }] as const,
  details: () => [...photoQueryKeys.all, "detail"] as const,
  detail: (id: string) => [...photoQueryKeys.details(), id] as const,
  processingQueue: () => [...photoQueryKeys.all, "processing-queue"] as const,
  filterOptions: () => [...photoQueryKeys.all, "filter-options"] as const,
};

// Hook to fetch photos list
export function usePhotos(
  page: number = 1,
  pageSize: number = 20,
  filters?: PhotoFilters
): UseQueryResult<PhotosListResponse, Error> {
  return useQuery({
    queryKey: photoQueryKeys.list(page, pageSize, filters),
    queryFn: () => fetchPhotos(page, pageSize, filters),
    staleTime: 1000 * 60 * 2, // 2 minutes
    refetchOnMount: true,
  });
}

// Hook to fetch single photo
export function usePhoto(photoId: string): UseQueryResult<Photo, Error> {
  return useQuery({
    queryKey: photoQueryKeys.detail(photoId),
    queryFn: () => fetchPhotoById(photoId),
    enabled: !!photoId,
    staleTime: 1000 * 60 * 5, // 5 minutes
  });
}

// Hook to fetch processing queue
export function useProcessingQueue(): UseQueryResult<ProcessingQueueResponse, Error> {
  return useQuery({
    queryKey: photoQueryKeys.processingQueue(),
    queryFn: fetchProcessingQueue,
    staleTime: 1000 * 10, // 10 seconds - more frequent updates
    refetchInterval: 5000, // Poll every 5 seconds
    refetchOnMount: true,
  });
}

// Hook to fetch filter options
export function useFilterOptions(): UseQueryResult<FilterOptionsResponse, Error> {
  return useQuery({
    queryKey: photoQueryKeys.filterOptions(),
    queryFn: fetchFilterOptions,
    staleTime: 1000 * 60 * 5, // 5 minutes
  });
}

// Hook to upload photo
export function useUploadPhoto(): UseMutationResult<UploadPhotoResponse, Error, File> {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: uploadPhoto,
    onSuccess: () => {
      // Invalidate photos list and processing queue
      queryClient.invalidateQueries({ queryKey: photoQueryKeys.lists() });
      queryClient.invalidateQueries({ queryKey: photoQueryKeys.processingQueue() });
    },
  });
}

// Hook to review photo
export function useReviewPhoto(): UseMutationResult<ReviewPhotoResponse, Error, ReviewPhotoRequest> {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: reviewPhoto,
    onSuccess: (_, variables) => {
      // Invalidate specific photo and lists
      queryClient.invalidateQueries({ queryKey: photoQueryKeys.detail(variables.photoId) });
      queryClient.invalidateQueries({ queryKey: photoQueryKeys.lists() });
      queryClient.invalidateQueries({ queryKey: photoQueryKeys.filterOptions() });
    },
  });
}

// Hook for bulk actions
export function useBulkPhotoAction(): UseMutationResult<BulkPhotoActionResponse, Error, BulkPhotoActionRequest> {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: bulkPhotoAction,
    onSuccess: () => {
      // Invalidate all photo queries
      queryClient.invalidateQueries({ queryKey: photoQueryKeys.all });
    },
  });
}

// Hook to update photo
export function useUpdatePhoto(): UseMutationResult<Photo, Error, { photoId: string; data: UpdatePhotoRequest }> {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: ({ photoId, data }) => updatePhoto(photoId, data),
    onSuccess: (updatedPhoto) => {
      // Update cache for specific photo
      queryClient.setQueryData(photoQueryKeys.detail(updatedPhoto.id), updatedPhoto);
      // Invalidate lists to reflect changes
      queryClient.invalidateQueries({ queryKey: photoQueryKeys.lists() });
    },
  });
}

// Hook to toggle favorite
export function useToggleFavorite(): UseMutationResult<Photo, Error, { photoId: string; isFavorite: boolean }> {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: ({ photoId, isFavorite }) => toggleFavorite(photoId, isFavorite),
    onSuccess: (updatedPhoto) => {
      queryClient.setQueryData(photoQueryKeys.detail(updatedPhoto.id), updatedPhoto);
      queryClient.invalidateQueries({ queryKey: photoQueryKeys.lists() });
    },
  });
}

// Hook to delete photo
export function useDeletePhoto(): UseMutationResult<void, Error, string> {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: deletePhoto,
    onSuccess: (_, photoId) => {
      // Remove from cache
      queryClient.removeQueries({ queryKey: photoQueryKeys.detail(photoId) });
      // Invalidate lists
      queryClient.invalidateQueries({ queryKey: photoQueryKeys.lists() });
      queryClient.invalidateQueries({ queryKey: photoQueryKeys.filterOptions() });
    },
  });
}

// Hook to retry processing
export function useRetryProcessing(): UseMutationResult<void, Error, string> {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: retryProcessing,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: photoQueryKeys.processingQueue() });
    },
  });
}

