/**
 * Component props interfaces for AI Modify components
 */

import type { EventCategory } from "@/features/classification/enum/EventCategory";

export interface CategoryPhotosModalProps {
  category: string | null;
  categoryInfo: {
    label: string;
    emoji: string;
    color: string;
  };
  photos: Array<{
    id: string;
    filename: string;
    originalName: string;
    originalUrl: string;
    optimizedUrl?: string;
    thumbnailUrl?: string;
    width?: number;
    height?: number;
    size: number;
    createdAt: string;
  }>;
  isLoading: boolean;
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  } | null;
  page: number;
  onClose: () => void;
  onPageChange: (page: number) => void;
}

