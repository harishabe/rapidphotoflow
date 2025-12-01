/**
 * Domain model interfaces for photos feature
 */

import type { PhotoStatus } from "../enum/PhotoStatus";
import type { EventType } from "../enum/EventType";

// Person detected in photo
export interface DetectedPerson {
  id: string;
  name: string;
  confidence: number;
  boundingBox?: {
    x: number;
    y: number;
    width: number;
    height: number;
  };
  thumbnailUrl?: string;
}

// Location metadata
export interface PhotoLocation {
  id: string;
  name: string;
  address?: string;
  city?: string;
  country?: string;
  coordinates?: {
    lat: number;
    lng: number;
  };
}

// Photo metadata
export interface PhotoMetadata {
  width: number;
  height: number;
  fileSize: number;
  mimeType: string;
  capturedAt?: string;
  camera?: string;
  lens?: string;
  aperture?: string;
  shutterSpeed?: string;
  iso?: number;
  focalLength?: string;
}

// Main Photo interface
export interface Photo {
  id: string;
  filename: string;
  originalUrl: string;
  thumbnailUrl: string;
  previewUrl: string;
  status: PhotoStatus;
  eventType?: EventType;
  people: DetectedPerson[];
  location?: PhotoLocation;
  metadata: PhotoMetadata;
  tags: string[];
  rating?: number;
  isFavorite: boolean;
  uploadedAt: string;
  processedAt?: string;
  reviewedAt?: string;
  reviewedBy?: string;
  notes?: string;
}

// Upload progress tracking
export interface UploadProgress {
  fileId: string;
  filename: string;
  progress: number;
  status: "pending" | "uploading" | "completed" | "failed";
  errorMessage?: string;
}

// Processing queue item
export interface ProcessingQueueItem {
  id: string;
  photoId: string;
  filename: string;
  thumbnailUrl?: string;
  status: "queued" | "processing" | "completed" | "failed";
  progress: number;
  currentStep?: string;
  steps: ProcessingStep[];
  startedAt?: string;
  completedAt?: string;
  errorMessage?: string;
}

export interface ProcessingStep {
  name: string;
  status: "pending" | "in_progress" | "completed" | "failed";
  progress: number;
}

// Filter types for photo review
export interface PhotoFilters {
  people: string[];
  locations: string[];
  events: EventType[];
  status: PhotoStatus[];
  dateRange?: {
    from: string;
    to: string;
  };
  rating?: number;
  favorites?: boolean;
  searchQuery?: string;
}

// Filter option (for dropdowns)
export interface FilterOption {
  id: string;
  label: string;
  count: number;
}

export interface PersonFilterOption extends FilterOption {
  thumbnailUrl?: string;
}

export interface LocationFilterOption extends FilterOption {
  city?: string;
  country?: string;
}

export interface EventFilterOption {
  type: EventType;
  label: string;
  count: number;
}

