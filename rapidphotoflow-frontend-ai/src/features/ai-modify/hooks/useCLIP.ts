import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  classifyPhotoWithCLIP,
  classifyBatchWithCLIP,
  getCLIPStats,
  getPhotosByCLIPCategory,
  classifyFolderWithCLIP,
  type CLIPClassificationStats,
} from "../api/clip-api";

/**
 * Hook for getting CLIP classification statistics
 */
export function useCLIPStats() {
  return useQuery<CLIPClassificationStats, Error>({
    queryKey: ["clipStats"],
    queryFn: getCLIPStats,
    staleTime: 30000, // 30 seconds
  });
}

/**
 * Hook for classifying a single photo with CLIP
 */
export function useClassifyPhotoWithCLIP() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (photoId: string) => classifyPhotoWithCLIP(photoId),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["clipStats"] });
      queryClient.invalidateQueries({ queryKey: ["gallery"] });
      queryClient.invalidateQueries({ queryKey: ["folderStructure"] });
      toast.success(
        `Photo classified as ${data.classification.category} (${(data.classification.confidence * 100).toFixed(1)}% confidence)`
      );
      if (data.organization) {
        toast.success(`Photo organized into ${data.organization.category} folder`);
      }
    },
    onError: (error: Error) => {
      toast.error(error.message || "Failed to classify photo with CLIP");
    },
  });
}

/**
 * Hook for classifying multiple photos with CLIP
 */
export function useClassifyBatchWithCLIP() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (photoIds: string[]) => classifyBatchWithCLIP(photoIds),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["clipStats"] });
      queryClient.invalidateQueries({ queryKey: ["gallery"] });
      queryClient.invalidateQueries({ queryKey: ["folderStructure"] });
      queryClient.invalidateQueries({ queryKey: ["clipPhotosByCategory"] });
      toast.success(
        `Classified ${data.successful} photos, ${data.failed} failed`
      );
    },
    onError: (error: Error) => {
      toast.error(error.message || "Failed to classify photos with CLIP");
    },
  });
}

/**
 * Hook for getting photos by CLIP classification category
 */
export function usePhotosByCLIPCategory(category: string | null, page: number = 1, limit: number = 24) {
  return useQuery({
    queryKey: ["clipPhotosByCategory", category, page, limit],
    queryFn: () => getPhotosByCLIPCategory(category!, page, limit),
    enabled: !!category,
    staleTime: 30000, // 30 seconds
  });
}

/**
 * Hook for classifying all images in user's upload folder
 */
export function useClassifyFolderWithCLIP() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => classifyFolderWithCLIP(),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["clipStats"] });
      queryClient.invalidateQueries({ queryKey: ["gallery"] });
      queryClient.invalidateQueries({ queryKey: ["folderStructure"] });
      queryClient.invalidateQueries({ queryKey: ["clipPhotosByCategory"] });
      toast.success(
        `Successfully processed ${data.processed} images and organized ${data.organized} files`
      );
      if (data.errors.length > 0) {
        toast.warning(`${data.errors.length} files had errors during processing`);
      }
    },
    onError: (error: Error) => {
      toast.error(error.message || "Failed to classify folder with CLIP");
    },
  });
}

