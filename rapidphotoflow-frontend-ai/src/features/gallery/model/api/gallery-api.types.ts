/**
 * API response interfaces for gallery API
 */

import type { ImageType } from "../../enum/ImageType";
import type { PhotoStatus } from "../../enum/PhotoStatus";

export interface GalleryPhoto {
  id: string;
  filename: string;
  originalName: string;
  mimeType: string;
  originalUrl: string;
  optimizedUrl?: string;
  thumbnailUrl?: string;
  size: number;
  width: number;
  height: number;
  status: PhotoStatus;
  uploadedBy: string;
  metadata?: {
    format: string;
    space: string;
    channels: number;
    hasAlpha: boolean;
    processingTime: number;
  };
  createdAt: string;
  updatedAt: string;
}

export interface GalleryResponse {
  photos: GalleryPhoto[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface GalleryFilters {
  status?: string;
  page?: number;
  limit?: number;
  imageType?: ImageType;
}

