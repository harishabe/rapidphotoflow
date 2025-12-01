import { useState, useCallback } from "react";
import { usePhotos, useReviewPhoto, useBulkPhotoAction, useDeletePhoto } from "./services/photos-service";
import { ReviewPhotosPresenter } from "./components/ReviewPhotosPresenter";
import { useToast } from "@/lib/ui/use-toast";
import type { PhotoFilters as PhotoFiltersType } from "./model/photo.model";

const DEFAULT_FILTERS: PhotoFiltersType = {
  people: [],
  locations: [],
  events: [],
  status: [],
  searchQuery: "",
};

export default function ReviewPhotos() {
  const [page, setPage] = useState(1);
  const [filters, setFilters] = useState<PhotoFiltersType>(DEFAULT_FILTERS);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  const { data: photosData, isLoading, error, refetch } = usePhotos(page, 12, filters);
  const { mutate: reviewPhoto } = useReviewPhoto();
  const { mutate: bulkAction } = useBulkPhotoAction();
  const { mutate: deletePhoto } = useDeletePhoto();
  const { toast } = useToast();

  const photos = photosData?.photos || [];

  const handleSelect = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  };

  const handleApprove = useCallback((photoId: string) => {
    reviewPhoto(
      { photoId, action: "approve" },
      {
        onSuccess: () => toast({ title: "Photo approved" }),
        onError: () => toast({ title: "Failed", variant: "destructive" }),
      }
    );
  }, [reviewPhoto, toast]);

  const handleReject = useCallback((photoId: string) => {
    reviewPhoto(
      { photoId, action: "reject" },
      {
        onSuccess: () => toast({ title: "Photo rejected" }),
        onError: () => toast({ title: "Failed", variant: "destructive" }),
      }
    );
  }, [reviewPhoto, toast]);

  const handleDelete = useCallback((photoId: string) => {
    if (confirm("Delete this photo?")) {
      deletePhoto(photoId, {
        onSuccess: () => toast({ title: "Photo deleted" }),
        onError: () => toast({ title: "Failed", variant: "destructive" }),
      });
    }
  }, [deletePhoto, toast]);

  const handleBulkDelete = () => {
    if (confirm(`Delete ${selectedIds.length} photos?`)) {
      bulkAction(
        { photoIds: selectedIds, action: "delete" },
        {
          onSuccess: () => { toast({ title: `${selectedIds.length} deleted` }); setSelectedIds([]); },
          onError: () => toast({ title: "Failed", variant: "destructive" }),
        }
      );
    }
  };

  const handleDeleteAll = () => {
    if (confirm("Are you sure you want to delete ALL photos? This cannot be undone.")) {
      bulkAction(
        { photoIds: [], action: "delete-all" },
        {
          onSuccess: () => { toast({ title: "All photos deleted" }); setSelectedIds([]); refetch(); },
          onError: () => toast({ title: "Failed", variant: "destructive" }),
        }
      );
    }
  };

  return (
    <ReviewPhotosPresenter
      photos={photos}
      isLoading={isLoading}
      error={error}
      filters={filters}
      selectedIds={selectedIds}
      page={page}
      totalPages={photosData?.pagination?.totalPages}
      onRefresh={refetch}
      onFiltersChange={setFilters}
      onSelect={handleSelect}
      onSelectAll={() => setSelectedIds(photos.map(p => p.id))}
      onClearSelection={() => setSelectedIds([])}
      onApprove={handleApprove}
      onReject={handleReject}
      onDelete={handleDelete}
      onBulkDelete={handleBulkDelete}
      onDeleteAll={handleDeleteAll}
      onPageChange={setPage}
    />
  );
}
