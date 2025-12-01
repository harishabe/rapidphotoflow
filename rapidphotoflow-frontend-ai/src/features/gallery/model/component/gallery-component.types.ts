/**
 * Component props interfaces for gallery components
 */

import type { GalleryPhoto, GalleryResponse } from "../api/gallery-api.types";
import type { ViewMode } from "../../enum/ViewMode";
import type { StatusFilter } from "../../enum/StatusFilter";
import type { ImageType } from "../../enum/ImageType";

export interface GalleryPagePresenterProps {
  data: GalleryResponse | null;
  isLoading: boolean;
  isError: boolean;
  isFetching: boolean;
  page: number;
  statusFilter: StatusFilter;
  imageType: ImageType;
  viewMode: ViewMode;
  selectedPhoto: GalleryPhoto | null;
  isDeleting: boolean;
  deletingPhotoId: string | undefined;
  onRefresh: () => void;
  onPageChange: (page: number) => void;
  onStatusFilterChange: (filter: StatusFilter) => void;
  onImageTypeChange: (type: ImageType) => void;
  onViewModeChange: (mode: ViewMode) => void;
  onView: (photo: GalleryPhoto) => void;
  onDelete: (id: string) => void;
  onCloseLightbox: () => void;
  onPrevious: () => void;
  onNext: () => void;
}

export interface GalleryCardProps {
  photo: GalleryPhoto;
  imageType?: ImageType;
  onView: (photo: GalleryPhoto) => void;
  onDelete: (id: string) => void;
  isDeleting?: boolean;
}

export interface LightboxProps {
  photo: GalleryPhoto | null;
  photos: GalleryPhoto[];
  imageType?: ImageType;
  onClose: () => void;
  onPrevious: () => void;
  onNext: () => void;
  onDelete: (id: string) => void;
}

