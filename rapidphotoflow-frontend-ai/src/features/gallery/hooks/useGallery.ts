import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  fetchMyPhotos,
  fetchPhoto,
  deletePhoto,
  GalleryFilters,
  GalleryResponse,
  GalleryPhoto,
} from "../api/gallery-api";

/**
 * Hook for fetching gallery photos with pagination
 */
export function useGallery(filters: GalleryFilters = {}) {
  return useQuery<GalleryResponse, Error>({
    queryKey: ["gallery", filters],
    queryFn: () => fetchMyPhotos(filters),
    staleTime: 30000, // 30 seconds
  });
}

/**
 * Hook for fetching a single photo
 */
export function usePhoto(id: string | null) {
  return useQuery<GalleryPhoto, Error>({
    queryKey: ["photo", id],
    queryFn: () => fetchPhoto(id!),
    enabled: !!id,
  });
}

/**
 * Hook for deleting photos
 */
export function useDeletePhoto() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deletePhoto,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["gallery"] });
      toast.success("Photo deleted successfully");
    },
    onError: (error: Error) => {
      toast.error(error.message || "Failed to delete photo");
    },
  });
}

