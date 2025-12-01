import { AlertCircle, RefreshCw, Search, HelpCircle } from "lucide-react";
import { PhotoGrid } from "./PhotoGrid";
import { Button } from "@/lib/ui/button";
import { Input } from "@/lib/ui/input";
import { Skeleton } from "@/lib/ui/skeleton";
import type { ReviewPhotosPresenterProps } from "../model/component/photo-component.types";

export function ReviewPhotosPresenter({
  photos,
  isLoading,
  error,
  filters,
  selectedIds,
  page,
  totalPages,
  onRefresh,
  onFiltersChange,
  onSelect,
  onSelectAll,
  onClearSelection,
  onApprove,
  onReject,
  onDelete,
  onBulkDelete,
  onDeleteAll,
  onPageChange,
}: ReviewPhotosPresenterProps) {
  return (
    <div className="bg-white rounded-lg border border-gray-200 shadow-sm">
      {/* Header */}
      <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
        <h2 className="text-lg font-semibold text-gray-900">Review Photos</h2>
        <button onClick={onRefresh} className="text-gray-400 hover:text-gray-600">
          <RefreshCw className="w-5 h-5" />
        </button>
      </div>

      {/* Search & Bulk Actions */}
      <div className="px-6 py-4 border-b border-gray-100 bg-gray-50">
        <div className="flex items-center gap-4">
          <div className="relative flex-1 max-w-xs">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <Input
              placeholder="Search photos..."
              className="pl-9 bg-white"
              value={filters.searchQuery}
              onChange={(e) => onFiltersChange({ ...filters, searchQuery: e.target.value })}
            />
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="p-6">
        {isLoading ? (
          <div className="grid grid-cols-3 sm:grid-cols-4 gap-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <Skeleton key={i} className="aspect-square rounded-lg" />
            ))}
          </div>
        ) : error ? (
          <div className="text-center py-12">
            <AlertCircle className="w-10 h-10 text-red-400 mx-auto mb-3" />
            <p className="text-gray-900 font-medium">Failed to load</p>
            <Button onClick={onRefresh} variant="outline" size="sm" className="mt-3">
              Try again
            </Button>
          </div>
        ) : (
          <PhotoGrid
            photos={photos}
            selectedIds={selectedIds}
            selectable={true}
            onSelect={(id, selected) => onSelect(id)}
            onSelectAll={onSelectAll}
            onClearSelection={onClearSelection}
            onDelete={onDelete}
            onDeleteSelected={onBulkDelete}
            onDeleteAll={onDeleteAll}
            onApprove={onApprove}
            onReject={onReject}
            emptyMessage="No photos found"
          />
        )}
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between px-6 py-4 border-t border-gray-200 bg-gray-50 rounded-b-lg">
        <button className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-700">
          <HelpCircle className="w-4 h-4" />
          Help Center
        </button>

        {/* Pagination */}
        {totalPages && totalPages > 1 && (
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={page === 1}
              onClick={() => onPageChange(page - 1)}
            >
              Previous
            </Button>
            <span className="text-sm text-gray-500 px-2">
              {page} / {totalPages}
            </span>
            <Button
              variant="outline"
              size="sm"
              disabled={page === totalPages}
              onClick={() => onPageChange(page + 1)}
            >
              Next
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
