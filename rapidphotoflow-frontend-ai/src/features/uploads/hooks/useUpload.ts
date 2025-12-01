import { useState, useCallback, useRef } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  uploadSingle,
  uploadBatch,
  getQueueStats,
  deleteUpload,
  UploadedImage,
} from "../api/upload-api";
import type { FileStatus } from "../enum/FileStatus";
import type { UploadFile, UseUploadOptions } from "../model/upload.types";

// Re-export types for backward compatibility
export type { FileStatus } from "../enum/FileStatus";
export type { UploadFile, UseUploadOptions } from "../model/upload.types";

export function useUpload(options: UseUploadOptions = {}) {
  const { maxConcurrent = 5, onComplete, onError } = options;
  const queryClient = useQueryClient();
  
  const [files, setFiles] = useState<UploadFile[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [overallProgress, setOverallProgress] = useState(0);
  const abortControllerRef = useRef<AbortController | null>(null);

  // Add files to queue
  const addFiles = useCallback((newFiles: FileList | File[]) => {
    const fileArray = Array.from(newFiles);
    
    // Validate files
    const validFiles = fileArray.filter((file) => {
      if (!file.type.startsWith("image/")) {
        toast.error(`${file.name} is not an image`);
        return false;
      }
      if (file.size > 50 * 1024 * 1024) {
        toast.error(`${file.name} is too large (max 50MB)`);
        return false;
      }
      return true;
    });

    const uploadFiles: UploadFile[] = validFiles.map((file) => ({
      id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      file,
      status: "pending",
      progress: 0,
      preview: URL.createObjectURL(file),
    }));

    setFiles((prev) => [...prev, ...uploadFiles]);
    return uploadFiles;
  }, []);

  // Remove file from queue
  const removeFile = useCallback((id: string) => {
    setFiles((prev) => {
      const file = prev.find((f) => f.id === id);
      if (file?.preview) {
        URL.revokeObjectURL(file.preview);
      }
      return prev.filter((f) => f.id !== id);
    });
  }, []);

  // Clear all files
  const clearFiles = useCallback(() => {
    files.forEach((file) => {
      if (file.preview) {
        URL.revokeObjectURL(file.preview);
      }
    });
    setFiles([]);
    setOverallProgress(0);
  }, [files]);

  // Upload single file
  const uploadSingleFile = useCallback(async (uploadFile: UploadFile) => {
    setFiles((prev) =>
      prev.map((f) =>
        f.id === uploadFile.id ? { ...f, status: "uploading" as FileStatus } : f
      )
    );

    try {
      const result = await uploadSingle(uploadFile.file, (progress) => {
        setFiles((prev) =>
          prev.map((f) =>
            f.id === uploadFile.id ? { ...f, progress: progress.percentage } : f
          )
        );
      });

      setFiles((prev) =>
        prev.map((f) =>
          f.id === uploadFile.id
            ? { ...f, status: "completed" as FileStatus, progress: 100, result }
            : f
        )
      );

      return result;
    } catch (error: any) {
      setFiles((prev) =>
        prev.map((f) =>
          f.id === uploadFile.id
            ? { ...f, status: "failed" as FileStatus, error: error.message }
            : f
        )
      );
      throw error;
    }
  }, []);

  // Start upload for all pending files
  const startUpload = useCallback(async () => {
    const pendingFiles = files.filter((f) => f.status === "pending");
    if (pendingFiles.length === 0) return;

    setIsUploading(true);
    abortControllerRef.current = new AbortController();

    try {
      if (pendingFiles.length === 1) {
        // Single file upload
        const result = await uploadSingleFile(pendingFiles[0]);
        onComplete?.([result]);
        toast.success("Upload complete!");
      } else {
        // Batch upload
        setFiles((prev) =>
          prev.map((f) =>
            f.status === "pending" ? { ...f, status: "uploading" as FileStatus } : f
          )
        );

        const result = await uploadBatch(
          pendingFiles.map((f) => f.file),
          (progress) => {
            setOverallProgress(progress.percentage);
          }
        );

        // Update file statuses based on results
        const resultMap = new Map(result.results.map((r) => [r.originalName, r]));
        const errorMap = new Map(result.errors.map((e) => [e.filename, e.error]));

        setFiles((prev) =>
          prev.map((f) => {
            if (f.status !== "uploading") return f;
            
            const uploadResult = resultMap.get(f.file.name);
            const error = errorMap.get(f.file.name);
            
            if (uploadResult) {
              return { ...f, status: "completed" as FileStatus, progress: 100, result: uploadResult };
            } else if (error) {
              return { ...f, status: "failed" as FileStatus, error };
            }
            return { ...f, status: "completed" as FileStatus, progress: 100 };
          })
        );

        onComplete?.(result.results);
        toast.success(
          `Upload complete! ${result.completed} succeeded, ${result.failed} failed`
        );
      }

      // Invalidate queries to refresh photo list and dashboard stats
      queryClient.invalidateQueries({ queryKey: ["photos"] });
      queryClient.invalidateQueries({ queryKey: ["uploads"] });
      queryClient.invalidateQueries({ queryKey: ["gallery"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard-stats"] });
    } catch (error: any) {
      toast.error(error.message || "Upload failed");
      onError?.(error);
    } finally {
      setIsUploading(false);
      abortControllerRef.current = null;
    }
  }, [files, uploadSingleFile, onComplete, onError, queryClient]);

  // Cancel upload
  const cancelUpload = useCallback(() => {
    abortControllerRef.current?.abort();
    setIsUploading(false);
    setFiles((prev) =>
      prev.map((f) =>
        f.status === "uploading" ? { ...f, status: "pending" as FileStatus, progress: 0 } : f
      )
    );
  }, []);

  // Retry failed uploads
  const retryFailed = useCallback(() => {
    setFiles((prev) =>
      prev.map((f) =>
        f.status === "failed" ? { ...f, status: "pending" as FileStatus, progress: 0, error: undefined } : f
      )
    );
  }, []);

  // Get counts
  const counts = {
    total: files.length,
    pending: files.filter((f) => f.status === "pending").length,
    uploading: files.filter((f) => f.status === "uploading").length,
    completed: files.filter((f) => f.status === "completed").length,
    failed: files.filter((f) => f.status === "failed").length,
  };

  return {
    files,
    isUploading,
    overallProgress,
    counts,
    addFiles,
    removeFile,
    clearFiles,
    startUpload,
    cancelUpload,
    retryFailed,
  };
}

// Hook for queue stats - only poll when enabled
export function useQueueStats(enabled: boolean = false) {
  return useQuery({
    queryKey: ["uploadStats"],
    queryFn: getQueueStats,
    refetchInterval: enabled ? 5000 : false, // Poll every 5 seconds only when uploading
    enabled,
    retry: 1,
    staleTime: 3000,
  });
}

// Hook for deleting uploads
export function useDeleteUpload() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteUpload,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["photos"] });
      queryClient.invalidateQueries({ queryKey: ["uploads"] });
      toast.success("Image deleted");
    },
    onError: (error: Error) => {
      toast.error(error.message || "Failed to delete");
    },
  });
}

