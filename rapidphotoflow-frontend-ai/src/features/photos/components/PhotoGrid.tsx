import { useState } from "react";
import { Grid3X3, LayoutGrid, List } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/lib/ui/button";
import { PhotoCard } from "./PhotoCard";
import type { PhotoGridProps } from "../model/component/photo-component.types";
import type { ViewMode } from "../enum/ViewMode";

export function PhotoGrid({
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

export function PhotoGrid({
  photos,
  selectedIds = [],
  selectable = false,
  onSelect,
  onSelectAll,
  onClearSelection,
  onView,
  onFavoriteToggle,
  onDelete,
  onDeleteSelected,
  onDeleteAll,
  onApprove,
  onReject,
  emptyMessage = "No photos found",
}: PhotoGridProps) {
  const [viewMode, setViewMode] = useState<ViewMode>("grid");

  const gridClasses: Record<ViewMode, string> = {
    grid: "grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4",
    large: "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6",
    list: "grid-cols-1 gap-3",
  };

  if (photos.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-center">
        <div className="w-24 h-24 rounded-full bg-gray-100 flex items-center justify-center mb-6">
          <Grid3X3 className="w-12 h-12 text-gray-300" />
        </div>
        <h3 className="text-lg font-medium text-gray-900 mb-2">{emptyMessage}</h3>
        <p className="text-gray-500 max-w-sm">
          Try adjusting your filters or upload some photos to get started.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          {selectable && (
            <>
              <span className="text-sm text-gray-600">
                {selectedIds.length > 0
                  ? `${selectedIds.length} selected`
                  : `${photos.length} photos`}
              </span>
              {selectedIds.length > 0 && (
                <>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={onClearSelection}
                    className="text-gray-600"
                  >
                    Clear selection
                  </Button>
                  {onDeleteSelected && (
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => onDeleteSelected(selectedIds)}
                      className="ml-2"
                    >
                      Delete Selected
                    </Button>
                  )}
                </>
              )}
              {selectedIds.length === 0 && (
                <>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={onSelectAll}
                    className="text-gray-600"
                  >
                    Select all
                  </Button>
                  {onDeleteAll && (
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={onDeleteAll}
                      className="ml-2"
                    >
                      Delete All
                    </Button>
                  )}
                </>
              )}
            </>
          )}
        </div>

        {/* View Mode Toggle */}
        <div className="flex items-center gap-1 bg-gray-100 rounded-lg p-1">
          <button
            onClick={() => setViewMode("grid")}
            className={cn(
              "p-2 rounded-md transition-colors",
              viewMode === "grid"
                ? "bg-white shadow-sm text-gray-900"
                : "text-gray-500 hover:text-gray-700"
            )}
            title="Grid view"
          >
            <Grid3X3 className="w-4 h-4" />
          </button>
          <button
            onClick={() => setViewMode("large")}
            className={cn(
              "p-2 rounded-md transition-colors",
              viewMode === "large"
                ? "bg-white shadow-sm text-gray-900"
                : "text-gray-500 hover:text-gray-700"
            )}
            title="Large view"
          >
            <LayoutGrid className="w-4 h-4" />
          </button>
          <button
            onClick={() => setViewMode("list")}
            className={cn(
              "p-2 rounded-md transition-colors",
              viewMode === "list"
                ? "bg-white shadow-sm text-gray-900"
                : "text-gray-500 hover:text-gray-700"
            )}
            title="List view"
          >
            <List className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Photo Grid */}
      <div className={cn("grid", gridClasses[viewMode])}>
        {photos.map((photo) => (
          <PhotoCard
            key={photo.id}
            photo={photo}
            isSelected={selectedIds.includes(photo.id)}
            selectable={selectable}
            onSelect={onSelect}
            onView={onView}
            onFavoriteToggle={onFavoriteToggle}
            onDelete={onDelete}
            onApprove={onApprove}
            onReject={onReject}
          />
        ))}
      </div>
    </div>
  );
}
