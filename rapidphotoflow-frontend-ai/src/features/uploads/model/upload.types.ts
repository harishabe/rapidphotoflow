/**
 * Domain model interfaces for upload feature
 */

import { type FileStatus } from "../enum/FileStatus";
import { type UploadedImage } from "./api/upload-api.types";

export interface UploadFile {
  id: string;
  file: File;
  status: FileStatus;
  progress: number;
  result?: UploadedImage;
  error?: string;
  preview?: string;
}

export interface UseUploadOptions {
  maxConcurrent?: number;
  onComplete?: (results: UploadedImage[]) => void;
  onError?: (error: Error) => void;
}

