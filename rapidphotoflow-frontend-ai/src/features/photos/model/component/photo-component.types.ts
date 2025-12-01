/**
 * Component props interfaces for photo components
 */

import type { Photo } from "../photo.model";
import type { PhotoFilters } from "../photo.model";
import type { ProcessingQueueItem } from "../photo.model";
import type { UploadProgress } from "../photo.model";
import type { ViewMode } from "../../enum/ViewMode";

export interface ReviewPhotosPresenterProps {
  photos: Photo[];
  isLoading: boolean;
  error: Error | null;
  filters: PhotoFilters;
  selectedIds: string[];
  page: number;
  totalPages?: number;
  onRefresh: () => void;
  onFiltersChange: (filters: PhotoFilters) => void;
  onSelect: (id: string) => void;
  onSelectAll: () => void;
  onClearSelection: () => void;
  onApprove: (photoId: string) => void;
  onReject: (photoId: string) => void;
  onDelete: (photoId: string) => void;
  onBulkDelete: () => void;
  onDeleteAll: () => void;
  onPageChange: (page: number) => void;
}

export interface ProcessingQueueSummary {
  queued: number;
  processing: number;
  completed: number;
  failed: number;
}

export interface ProcessingQueuePresenterProps {
  items: ProcessingQueueItem[];
  summary: ProcessingQueueSummary;
  isLoading: boolean;
  error: Error | null;
  onRefresh: () => void;
  onRetry: (photoId: string) => void;
}

export interface PhotoGridProps {
  photos: Photo[];
  selectedIds?: string[];
  selectable?: boolean;
  onSelect?: (photoId: string, selected: boolean) => void;
  onSelectAll?: () => void;
  onClearSelection?: () => void;
  onView?: (photo: Photo) => void;
  onFavoriteToggle?: (photoId: string, isFavorite: boolean) => void;
  onDelete?: (photoId: string) => void;
  onDeleteSelected?: (selectedIds: string[]) => void;
  onDeleteAll?: () => void;
  onApprove?: (photoId: string) => void;
  onReject?: (photoId: string) => void;
  emptyMessage?: string;
}

export interface PhotoCardProps {
  photo: Photo;
  isSelected?: boolean;
  selectable?: boolean;
  onSelect?: (photoId: string, selected: boolean) => void;
  onView?: (photo: Photo) => void;
  onFavoriteToggle?: (photoId: string, isFavorite: boolean) => void;
  onDelete?: (photoId: string) => void;
  onApprove?: (photoId: string) => void;
  onReject?: (photoId: string) => void;
}

export interface PhotoDetailDialogProps {
  photo: Photo | null;
  isOpen: boolean;
  onClose: () => void;
  onApprove?: (photoId: string, notes?: string) => void;
  onReject?: (photoId: string, notes?: string) => void;
  onFavoriteToggle?: (photoId: string, isFavorite: boolean) => void;
  onRatingChange?: (photoId: string, rating: number) => void;
  onPrevious?: () => void;
  onNext?: () => void;
  hasPrevious?: boolean;
  hasNext?: boolean;
}

export interface UploadDropzoneProps {
  onFilesSelected: (files: File[]) => void;
  uploads: UploadProgress[];
  isUploading: boolean;
  maxFiles?: number;
  acceptedTypes?: string[];
  onCancel?: () => void;
  onNext?: () => void;
}

export interface PhotoFiltersProps {
  filters: PhotoFilters;
  onFiltersChange: (filters: PhotoFilters) => void;
  filterOptions?: {
    people: Array<{ id: string; label: string; count: number; thumbnailUrl?: string }>;
    locations: Array<{ id: string; label: string; count: number; city?: string; country?: string }>;
    events: Array<{ type: string; label: string; count: number }>;
  };
  isLoading?: boolean;
}

export interface BulkActionsBarProps {
  selectedCount: number;
  onApprove?: () => void;
  onReject?: () => void;
  onDelete?: () => void;
  onReprocess?: () => void;
  onDownload?: () => void;
  onClearSelection: () => void;
  isProcessing?: boolean;
}

export interface RecentPhotosSidebarProps {
  photos: Photo[];
  isLoading?: boolean;
  onPhotoClick?: (photo: Photo) => void;
}

export interface ProcessingQueuePanelProps {
  data?: {
    items: ProcessingQueueItem[];
    summary: ProcessingQueueSummary;
  };
  isLoading?: boolean;
  onRetry?: (photoId: string) => void;
}

export interface PhotoFiltersProps {
  filters: PhotoFilters;
  onFiltersChange: (filters: PhotoFilters) => void;
  filterOptions?: {
    people: Array<{ id: string; label: string; count: number; thumbnailUrl?: string }>;
    locations: Array<{ id: string; label: string; count: number; city?: string; country?: string }>;
    events: Array<{ type: string; label: string; count: number }>;
  };
  isLoading?: boolean;
}

export interface SummaryCardProps {
  label: string;
  value: number | string;
  icon: React.ReactNode;
  color: "blue" | "green" | "yellow" | "purple" | "red";
}

