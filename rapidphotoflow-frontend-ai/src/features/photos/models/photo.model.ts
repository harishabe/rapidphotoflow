// Photo status enum
export type PhotoStatus = 
  | "pending" 
  | "uploading" 
  | "processing" 
  | "completed" 
  | "failed" 
  | "reviewed" 
  | "approved" 
  | "rejected";

// Event types for categorization
export type EventType = 
  | "wedding" 
  | "beach" 
  | "birthday" 
  | "corporate" 
  | "graduation" 
  | "holiday" 
  | "portrait" 
  | "other";

export const EVENT_LABELS: Record<EventType, string> = {
  wedding: "Wedding",
  beach: "Beach",
  birthday: "Birthday",
  corporate: "Corporate",
  graduation: "Graduation",
  holiday: "Holiday",
  portrait: "Portrait",
  other: "Other",
};

export const EVENT_COLORS: Record<EventType, string> = {
  wedding: "bg-pink-100 text-pink-700 border-pink-200",
  beach: "bg-cyan-100 text-cyan-700 border-cyan-200",
  birthday: "bg-amber-100 text-amber-700 border-amber-200",
  corporate: "bg-slate-100 text-slate-700 border-slate-200",
  graduation: "bg-indigo-100 text-indigo-700 border-indigo-200",
  holiday: "bg-red-100 text-red-700 border-red-200",
  portrait: "bg-violet-100 text-violet-700 border-violet-200",
  other: "bg-gray-100 text-gray-700 border-gray-200",
};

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

