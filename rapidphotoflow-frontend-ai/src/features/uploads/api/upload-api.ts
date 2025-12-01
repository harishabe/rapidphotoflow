import { env } from "@/app/config/env";
import { apiService } from "@/lib/api/api-service";
import type {
  UploadedImage,
  BatchUploadResult,
  UploadProgress,
  QueueStats,
} from "../model/api/upload-api.types";

// Re-export types for backward compatibility
export type {
  UploadedImage,
  BatchUploadResult,
  UploadProgress,
  QueueStats,
} from "../model/api/upload-api.types";

// Get API base URL (without /api suffix for direct endpoint calls)
const getApiUrl = () => env.API_URL || "http://localhost:3000";

/**
 * Upload a single image
 */
export async function uploadSingle(
  file: File,
  onProgress?: (progress: UploadProgress) => void
): Promise<UploadedImage> {
  const formData = new FormData();
  formData.append("file", file);

  const token = apiService.getAuthToken();
  if (!token) {
    throw new Error("Authentication required. Please log in.");
  }

  const xhr = new XMLHttpRequest();
  
  return new Promise((resolve, reject) => {
    // Track upload progress
    if (onProgress) {
      xhr.upload.addEventListener("progress", (event) => {
        if (event.lengthComputable) {
          onProgress({
            loaded: event.loaded,
            total: event.total,
            percentage: Math.round((event.loaded / event.total) * 100),
          });
        }
      });
    }

    xhr.addEventListener("load", () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        try {
          const result = JSON.parse(xhr.responseText);
          resolve(result.data);
        } catch (error) {
          reject(new Error("Failed to parse response"));
        }
      } else {
        try {
          const error = JSON.parse(xhr.responseText);
          reject(new Error(error.message || "Upload failed"));
        } catch {
          reject(new Error(`Upload failed with status ${xhr.status}`));
        }
      }
    });

    xhr.addEventListener("error", () => {
      reject(new Error("Network error during upload"));
    });

    xhr.addEventListener("abort", () => {
      reject(new Error("Upload aborted"));
    });

    xhr.open("POST", `${getApiUrl()}/api/v1/uploads/single`);
    xhr.setRequestHeader("Authorization", `Bearer ${token}`);
    xhr.send(formData);
  });
}

/**
 * Upload multiple images in a batch
 */
export async function uploadBatch(
  files: File[],
  onProgress?: (progress: { 
    uploaded: number; 
    total: number; 
    currentFile: string;
    percentage: number;
  }) => void
): Promise<BatchUploadResult> {
  const formData = new FormData();
  
  for (const file of files) {
    formData.append("files", file);
  }

  const token = apiService.getAuthToken();
  if (!token) {
    throw new Error("Authentication required. Please log in.");
  }

  const xhr = new XMLHttpRequest();
  
  return new Promise((resolve, reject) => {
    xhr.upload.addEventListener("progress", (event) => {
      if (event.lengthComputable && onProgress) {
        onProgress({
          uploaded: event.loaded,
          total: event.total,
          currentFile: "",
          percentage: Math.round((event.loaded / event.total) * 100),
        });
      }
    });

    xhr.addEventListener("load", () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        try {
          const result = JSON.parse(xhr.responseText);
          resolve(result.data);
        } catch (error) {
          reject(new Error("Failed to parse response"));
        }
      } else {
        try {
          const error = JSON.parse(xhr.responseText);
          reject(new Error(error.message || "Upload failed"));
        } catch {
          reject(new Error(`Upload failed with status ${xhr.status}`));
        }
      }
    });

    xhr.addEventListener("error", () => {
      reject(new Error("Network error during upload"));
    });

    xhr.addEventListener("abort", () => {
      reject(new Error("Upload aborted"));
    });

    xhr.open("POST", `${getApiUrl()}/api/v1/uploads/batch`);
    xhr.setRequestHeader("Authorization", `Bearer ${token}`);
    xhr.send(formData);
  });
}

/**
 * Get batch upload status
 */
export async function getBatchStatus(batchId: string): Promise<BatchUploadResult> {
  const response = await apiService.get<{ data: BatchUploadResult }>(
    `/v1/uploads/status/${batchId}`
  );
  return response.data.data;
}

/**
 * Get upload queue statistics
 */
export async function getQueueStats(): Promise<QueueStats> {
  const response = await apiService.get<{ data: QueueStats }>("/v1/uploads/stats");
  return response.data.data;
}

/**
 * Get upload details
 */
export async function getUpload(id: string): Promise<UploadedImage> {
  const response = await apiService.get<{ data: UploadedImage }>(`/v1/uploads/${id}`);
  return response.data.data;
}

/**
 * Delete an upload
 */
export async function deleteUpload(id: string): Promise<void> {
  await apiService.delete(`/v1/uploads/${id}`);
}
