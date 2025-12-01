import { X, ChevronLeft, ChevronRight, Loader2, ImageOff } from "lucide-react";
import { Button } from "@/lib/ui/button";
import { cn } from "@/lib/utils";
import { ImageWithPlaceholder } from "@/lib/components/ImageWithPlaceholder";
import { env } from "@/app/config/env";
import type { CategoryPhotosModalProps } from "../model/component/ai-modify-component.types";

const BACKEND_URL = env.API_URL || "http://localhost:3000";

const normalizeUrl = (url?: string) => {
  if (!url) return url;
  if (url.startsWith("http://") || url.startsWith("https://")) {
    return url;
  }
  // Ensure path starts with /uploads/ for static file serving
  let normalizedPath = url.startsWith("/") ? url : `/${url}`;
  if (!normalizedPath.startsWith("/uploads/")) {
    normalizedPath = `/uploads${normalizedPath}`;
  }
  return `${BACKEND_URL}${normalizedPath}`;
};

export function CategoryPhotosModal({
  category,
  categoryInfo,
  photos,
  isLoading,
  pagination,
  page,
  onClose,
  onPageChange,
}: CategoryPhotosModalProps) {
  if (!category) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-6xl max-h-[90vh] flex flex-col m-4">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div className="flex items-center gap-3">
            <div className={cn("p-2 rounded-lg", categoryInfo.color)}>
              <span className="text-2xl">{categoryInfo.emoji}</span>
            </div>
            <div>
              <h2 className="text-xl font-bold text-gray-900">{categoryInfo.label} Photos</h2>
              <p className="text-sm text-gray-500">
                {pagination?.total || 0} {pagination?.total === 1 ? "photo" : "photos"} in this category
              </p>
            </div>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={onClose}
            className="rounded-full"
          >
            <X className="w-5 h-5" />
          </Button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {isLoading ? (
            <div className="flex flex-col items-center justify-center py-20">
              <Loader2 className="w-10 h-10 text-purple-500 animate-spin mb-4" />
              <p className="text-gray-500">Loading photos...</p>
            </div>
          ) : photos.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20">
              <div className="p-4 bg-gray-100 rounded-full mb-4">
                <ImageOff className="w-10 h-10 text-gray-400" />
              </div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">No photos found</h3>
              <p className="text-gray-500">No photos classified in this category yet</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
              {photos.map((photo) => {
                const imageUrl = normalizeUrl(photo.thumbnailUrl || photo.optimizedUrl || photo.originalUrl);
                return (
                  <div
                    key={photo.id}
                    className="group relative aspect-square bg-gray-100 rounded-lg overflow-hidden cursor-pointer hover:shadow-lg transition-shadow"
                  >
                    <ImageWithPlaceholder
                      src={imageUrl}
                      alt={photo.originalName || photo.filename}
                      className="w-full h-full group-hover:scale-105 transition-transform duration-300"
                      placeholderClassName="rounded-lg"
                      loading="lazy"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity">
                      <div className="absolute bottom-0 left-0 right-0 p-2">
                        <p className="text-white text-xs truncate" title={photo.originalName || photo.filename}>
                          {photo.originalName || photo.filename}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Pagination */}
        {pagination && pagination.totalPages > 1 && (
          <div className="flex items-center justify-between p-6 border-t border-gray-200">
            <Button
              variant="outline"
              size="sm"
              onClick={() => onPageChange(Math.max(1, page - 1))}
              disabled={page === 1}
              className="gap-2"
            >
              <ChevronLeft className="w-4 h-4" />
              Previous
            </Button>

            <div className="text-sm text-gray-600">
              Page {page} of {pagination.totalPages}
            </div>

            <Button
              variant="outline"
              size="sm"
              onClick={() => onPageChange(Math.min(pagination.totalPages, page + 1))}
              disabled={page === pagination.totalPages}
              className="gap-2"
            >
              Next
              <ChevronRight className="w-4 h-4" />
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}

