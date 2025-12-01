import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  organizePhoto,
  organizePhotos,
  organizeAll,
  organizeByCategory,
  organizeUnclassified,
  getFolderStructure,
  classifyAndOrganize,
  type OrganizeStats,
  type FolderStructure,
} from "../api/classification-api";
import type { EventCategory } from "../enum/EventCategory";

/**
 * Hook for organizing a single photo
 */
export function useOrganizePhoto() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (photoId: string) => organizePhoto(photoId),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["folderStructure"] });
      queryClient.invalidateQueries({ queryKey: ["gallery"] });
      if (data.success) {
        toast.success(`Photo organized into ${data.category} folder`);
      } else {
        toast.error(data.error || "Failed to organize photo");
      }
    },
    onError: (error: Error) => {
      toast.error(error.message || "Failed to organize photo");
    },
  });
}

/**
 * Hook for organizing multiple photos
 */
export function useOrganizePhotos() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (photoIds: string[]) => organizePhotos(photoIds),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["folderStructure"] });
      queryClient.invalidateQueries({ queryKey: ["gallery"] });
      toast.success(
        `Organized ${data.stats.organized} photos, skipped ${data.stats.skipped}, failed ${data.stats.failed}`
      );
    },
    onError: (error: Error) => {
      toast.error(error.message || "Failed to organize photos");
    },
  });
}

/**
 * Hook for organizing all classified photos
 */
export function useOrganizeAll() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => organizeAll(),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["folderStructure"] });
      queryClient.invalidateQueries({ queryKey: ["gallery"] });
      toast.success(
        `Organized ${data.organized} photos, skipped ${data.skipped}, failed ${data.failed}`
      );
    },
    onError: (error: Error) => {
      toast.error(error.message || "Failed to organize photos");
    },
  });
}

/**
 * Hook for organizing photos by category
 */
export function useOrganizeByCategory() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (category: EventCategory) => organizeByCategory(category),
    onSuccess: (data, category) => {
      queryClient.invalidateQueries({ queryKey: ["folderStructure"] });
      queryClient.invalidateQueries({ queryKey: ["gallery"] });
      toast.success(
        `Organized ${data.organized} ${category} photos, skipped ${data.skipped}, failed ${data.failed}`
      );
    },
    onError: (error: Error) => {
      toast.error(error.message || "Failed to organize photos");
    },
  });
}

/**
 * Hook for organizing unclassified photos to default folder
 */
export function useOrganizeUnclassified() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => organizeUnclassified(),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["folderStructure"] });
      queryClient.invalidateQueries({ queryKey: ["gallery"] });
      toast.success(
        `Organized ${data.organized} unclassified photos to "AI classify" folder, skipped ${data.skipped}, failed ${data.failed}`
      );
    },
    onError: (error: Error) => {
      toast.error(error.message || "Failed to organize unclassified photos");
    },
  });
}

/**
 * Hook for getting folder structure
 */
export function useFolderStructure() {
  return useQuery<FolderStructure, Error>({
    queryKey: ["folderStructure"],
    queryFn: getFolderStructure,
    staleTime: 30000, // 30 seconds
  });
}

/**
 * Hook for classify and organize in one step
 */
export function useClassifyAndOrganize() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (photoIds?: string[]) => classifyAndOrganize(photoIds),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["classificationStats"] });
      queryClient.invalidateQueries({ queryKey: ["folderStructure"] });
      queryClient.invalidateQueries({ queryKey: ["gallery"] });
      toast.success(
        `Classified ${data.classification.queued} photos and organized ${data.organization.organized} photos`
      );
    },
    onError: (error: Error) => {
      toast.error(error.message || "Failed to classify and organize photos");
    },
  });
}

