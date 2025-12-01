/**
 * Component props interfaces for upload components
 */

import { type UploadFile } from "../upload.types";
import { type FileStatus } from "../../enum/FileStatus";

export interface UploadDropzoneProps {
  onFilesSelected: (files: FileList | File[]) => void;
  disabled?: boolean;
  maxFiles?: number;
  accept?: string;
  className?: string;
}

export interface UploadProgressListProps {
  files: UploadFile[];
  onRemove: (id: string) => void;
  showPreviews?: boolean;
  maxHeight?: string;
}

export interface ImageGalleryModalProps {
  files: UploadFile[];
  isOpen: boolean;
  onClose: () => void;
  onStartUpload: () => void;
  onRemove: (id: string) => void;
  onCancelUpload: () => void;
  onRetryFailed: () => void;
  onClearFiles: () => void;
  isUploading: boolean;
  hasPending: boolean;
  hasFailed: boolean;
  hasFiles: boolean;
  overallProgress: number;
  counts: { pending: number; uploading: number; completed: number; failed: number };
}

export interface UploadWithGalleryPresenterProps {
  files: UploadFile[];
  isUploading: boolean;
  overallProgress: number;
  counts: { pending: number; uploading: number; completed: number; failed: number };
  showGalleryModal: boolean;
  onFilesSelected: (files: FileList | File[]) => void;
  onCloseModal: () => void;
  onStartUpload: () => void;
  onRemove: (id: string) => void;
  onCancelUpload: () => void;
  onRetryFailed: () => void;
  onClearFiles: () => void;
}

