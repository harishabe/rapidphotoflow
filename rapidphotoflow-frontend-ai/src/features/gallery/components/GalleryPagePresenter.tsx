import { 
  Images, 
  Grid3X3, 
  LayoutGrid,
  Filter,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  Loader2,
  ImageOff,
} from "lucide-react";
import { Button } from "@/lib/ui/button";
import { cn } from "@/lib/utils";
import { GalleryCard } from "./GalleryCard";
import { Lightbox } from "./Lightbox";
import type { GalleryPagePresenterProps } from "../model/component/gallery-component.types";
import type { ViewMode } from "../enum/ViewMode";
import type { StatusFilter } from "../enum/StatusFilter";
import type { ImageType } from "../enum/ImageType";

export function GalleryPagePresenter({
  data,
  isLoading,
  isError,
  isFetching,
  page,
  statusFilter,
  imageType,
  viewMode,
  selectedPhoto,
  isDeleting,
  deletingPhotoId,
  onRefresh,
  onPageChange,
  onStatusFilterChange,
  onImageTypeChange,
  onViewModeChange,
  onView,
  onDelete,
  onCloseLightbox,
  onPrevious,
  onNext,
}: GalleryPagePresenterProps) {
  const photos = data?.photos || [];
  const pagination = data?.pagination;

  const statusOptions: { value: StatusFilter; label: string; color: string }[] = [
    { value: "all", label: "All Photos", color: "bg-gray-100 text-gray-700" },
    { value: "completed", label: "Completed", color: "bg-green-100 text-green-700" },
    { value: "processing", label: "Processing", color: "bg-blue-100 text-blue-700" },
    { value: "pending", label: "Pending", color: "bg-yellow-100 text-yellow-700" },
    { value: "failed", label: "Failed", color: "bg-red-100 text-red-700" },
  ];

  const imageTypeOptions: { value: ImageType; label: string; icon: string }[] = [
    { value: "thumbnail", label: "Thumbnails", icon: "🖼️" },
    { value: "optimized", label: "Optimized", icon: "⚡" },
    { value: "original", label: "Original", icon: "📷" },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-gradient-to-br from-violet-500 to-purple-600 rounded-xl text-white">
            <Images className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Gallery</h1>
            <p className="text-sm text-gray-500">
              {pagination?.total || 0} photos in your collection
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {/* View Mode Toggle */}
          <div className="flex bg-gray-100 rounded-lg p-1">
            <button
              onClick={() => onViewModeChange("grid")}
              className={cn(
                "p-2 rounded-md transition-colors",
                viewMode === "grid" 
                  ? "bg-white shadow-sm text-gray-900" 
                  : "text-gray-500 hover:text-gray-700"
              )}
              title="Grid view"
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
            <button
              onClick={() => onViewModeChange("compact")}
              className={cn(
                "p-2 rounded-md transition-colors",
                viewMode === "compact" 
                  ? "bg-white shadow-sm text-gray-900" 
                  : "text-gray-500 hover:text-gray-700"
              )}
              title="Compact view"
            >
              <Grid3X3 className="w-4 h-4" />
            </button>
          </div>

          {/* Refresh */}
          <Button
            variant="outline"
            size="sm"
            onClick={onRefresh}
            disabled={isFetching}
            className="gap-2"
          >
            <RefreshCw className={cn("w-4 h-4", isFetching && "animate-spin")} />
            Refresh
          </Button>
        </div>
      </div>

      {/* Filters */}
      <div className="space-y-3">
        {/* Status Filters */}
        <div className="flex items-center gap-2 flex-wrap">
          <Filter className="w-4 h-4 text-gray-400" />
          <span className="text-sm text-gray-500 font-medium">Status:</span>
          {statusOptions.map((option) => (
            <button
              key={option.value}
              onClick={() => {
                onStatusFilterChange(option.value);
                onPageChange(1);
              }}
              className={cn(
                "px-3 py-1.5 rounded-full text-sm font-medium transition-all",
                statusFilter === option.value
                  ? option.color
                  : "bg-gray-50 text-gray-500 hover:bg-gray-100"
              )}
            >
              {option.label}
            </button>
          ))}
        </div>

        {/* Image Type Filters */}
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-sm text-gray-500 font-medium">Image Type:</span>
          {imageTypeOptions.map((option) => (
            <button
              key={option.value}
              onClick={() => {
                onImageTypeChange(option.value);
                onPageChange(1);
              }}
              className={cn(
                "px-3 py-1.5 rounded-full text-sm font-medium transition-all flex items-center gap-2",
                imageType === option.value
                  ? "bg-violet-100 text-violet-700 border-2 border-violet-300"
                  : "bg-gray-50 text-gray-500 hover:bg-gray-100 border-2 border-transparent"
              )}
            >
              <span>{option.icon}</span>
              {option.label}
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      {isLoading ? (
        <div className="flex flex-col items-center justify-center py-20">
          <Loader2 className="w-10 h-10 text-violet-500 animate-spin mb-4" />
          <p className="text-gray-500">Loading your photos...</p>
        </div>
      ) : isError ? (
        <div className="flex flex-col items-center justify-center py-20">
          <div className="p-4 bg-red-50 rounded-full mb-4">
            <ImageOff className="w-10 h-10 text-red-400" />
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">Failed to load photos</h3>
          <p className="text-gray-500 mb-4">Something went wrong while fetching your photos.</p>
          <Button onClick={onRefresh} variant="outline">
            Try Again
          </Button>
        </div>
      ) : photos.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20">
          <div className="p-4 bg-gray-100 rounded-full mb-4">
            <Images className="w-10 h-10 text-gray-400" />
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">No photos yet</h3>
          <p className="text-gray-500 mb-4">
            {statusFilter === "all" 
              ? "Upload some photos to see them here." 
              : `No ${statusFilter} photos found.`}
          </p>
          {statusFilter !== "all" && (
            <Button onClick={() => onStatusFilterChange("all")} variant="outline">
              View All Photos
            </Button>
          )}
        </div>
      ) : (
        <>
          {/* Photo Grid */}
          <div className={cn(
            "grid gap-4",
            viewMode === "grid" 
              ? "grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5" 
              : "grid-cols-3 sm:grid-cols-4 lg:grid-cols-6 xl:grid-cols-8"
          )}>
            {photos.map((photo) => (
              <GalleryCard
                key={photo.id}
                photo={photo}
                imageType={imageType}
                onView={onView}
                onDelete={onDelete}
                isDeleting={isDeleting && deletingPhotoId === photo.id}
              />
            ))}
          </div>

          {/* Pagination */}
          {pagination && pagination.totalPages > 1 && (
            <div className="flex items-center justify-center gap-4 pt-6">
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
              
              <div className="flex items-center gap-2">
                {Array.from({ length: Math.min(5, pagination.totalPages) }, (_, i) => {
                  let pageNum: number;
                  if (pagination.totalPages <= 5) {
                    pageNum = i + 1;
                  } else if (page <= 3) {
                    pageNum = i + 1;
                  } else if (page >= pagination.totalPages - 2) {
                    pageNum = pagination.totalPages - 4 + i;
                  } else {
                    pageNum = page - 2 + i;
                  }
                  
                  return (
                    <button
                      key={pageNum}
                      onClick={() => onPageChange(pageNum)}
                      className={cn(
                        "w-10 h-10 rounded-lg text-sm font-medium transition-colors",
                        page === pageNum
                          ? "bg-violet-600 text-white"
                          : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                      )}
                    >
                      {pageNum}
                    </button>
                  );
                })}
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
        </>
      )}

      {/* Lightbox */}
      <Lightbox
        photo={selectedPhoto}
        photos={photos}
        imageType={imageType}
        onClose={onCloseLightbox}
        onPrevious={onPrevious}
        onNext={onNext}
        onDelete={onDelete}
      />
    </div>
  );
}

