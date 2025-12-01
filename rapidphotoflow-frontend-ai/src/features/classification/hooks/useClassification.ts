import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  classifyPhoto,
  classifyBatch,
  classifyAll,
  getClassification,
  getMyClassifications,
  getClassificationStats,
  getQueueStats,
  getCostEstimate,
  retryClassification,
  Classification,
  ClassificationStats,
  QueueStats,
  CostEstimate,
} from "../api/classification-api";

/**
 * Hook for getting a single classification
 */
export function useClassification(photoId: string | null) {
  return useQuery<Classification | null, Error>({
    queryKey: ["classification", photoId],
    queryFn: () => (photoId ? getClassification(photoId) : Promise.resolve(null)),
    enabled: !!photoId,
  });
}

/**
 * Hook for getting user's classifications
 */
export function useMyClassifications(
  options: { status?: string; category?: string; page?: number; limit?: number } = {}
) {
  return useQuery({
    queryKey: ["classifications", options],
    queryFn: () => getMyClassifications(options),
    staleTime: 30000,
  });
}

/**
 * Hook for getting classification statistics
 */
export function useClassificationStats() {
  return useQuery<ClassificationStats, Error>({
    queryKey: ["classificationStats"],
    queryFn: getClassificationStats,
    staleTime: 30000,
  });
}

/**
 * Hook for getting queue statistics
 */
export function useQueueStats(enabled: boolean = true) {
  return useQuery<QueueStats, Error>({
    queryKey: ["queueStats"],
    queryFn: getQueueStats,
    refetchInterval: enabled ? 5000 : false, // Poll every 5 seconds when enabled
    enabled,
  });
}

/**
 * Hook for getting cost estimate
 */
export function useCostEstimate(count: number, model: string = 'gpt-4o') {
  return useQuery<CostEstimate, Error>({
    queryKey: ["costEstimate", count, model],
    queryFn: () => getCostEstimate(count, model),
    enabled: count > 0,
  });
}

/**
 * Hook for classifying a single photo
 */
export function useClassifyPhoto() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ photoId, options }: { photoId: string; options?: { model?: string; sync?: boolean } }) =>
      classifyPhoto(photoId, options),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["classification", data.photoId] });
      queryClient.invalidateQueries({ queryKey: ["classifications"] });
      queryClient.invalidateQueries({ queryKey: ["classificationStats"] });
      toast.success(data.status === 'completed' ? 'Photo classified!' : 'Photo queued for classification');
    },
    onError: (error: Error) => {
      toast.error(error.message || "Failed to classify photo");
    },
  });
}

/**
 * Hook for classifying multiple photos
 */
export function useClassifyBatch() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ photoIds, options }: { photoIds: string[]; options?: { model?: string } }) =>
      classifyBatch(photoIds, options),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["classifications"] });
      queryClient.invalidateQueries({ queryKey: ["classificationStats"] });
      queryClient.invalidateQueries({ queryKey: ["queueStats"] });
      toast.success(`${data.queued} photos queued for classification`);
    },
    onError: (error: Error) => {
      toast.error(error.message || "Failed to queue photos");
    },
  });
}

/**
 * Hook for classifying all unclassified photos
 */
export function useClassifyAll() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (options?: { model?: string }) => classifyAll(options),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["classifications"] });
      queryClient.invalidateQueries({ queryKey: ["classificationStats"] });
      queryClient.invalidateQueries({ queryKey: ["queueStats"] });
      if (data.queued > 0) {
        toast.success(`${data.queued} photos queued for classification`);
      } else {
        toast.info("All photos are already classified");
      }
    },
    onError: (error: Error) => {
      toast.error(error.message || "Failed to classify photos");
    },
  });
}

/**
 * Hook for retrying failed classification
 */
export function useRetryClassification() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (photoId: string) => retryClassification(photoId),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["classification", data.photoId] });
      queryClient.invalidateQueries({ queryKey: ["classifications"] });
      queryClient.invalidateQueries({ queryKey: ["classificationStats"] });
      toast.success("Classification retry queued");
    },
    onError: (error: Error) => {
      toast.error(error.message || "Failed to retry classification");
    },
  });
}

