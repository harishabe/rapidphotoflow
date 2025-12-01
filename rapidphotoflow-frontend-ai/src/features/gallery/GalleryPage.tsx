import { useState, useCallback } from "react";
import { useGallery, useDeletePhoto } from "./hooks/useGallery";
import { GalleryPagePresenter } from "./components/GalleryPagePresenter";
import type { GalleryPhoto } from "./api/gallery-api";
import type { ViewMode } from "./enum/ViewMode";
import type { StatusFilter } from "./enum/StatusFilter";
import type { ImageType } from "./enum/ImageType";

export default function GalleryPage() {
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [imageType, setImageType] = useState<ImageType>("thumbnail");
  const [viewMode, setViewMode] = useState<ViewMode>("grid");
  const [selectedPhoto, setSelectedPhoto] = useState<GalleryPhoto | null>(null);
  
  const filters = {
    status: statusFilter === "all" ? undefined : statusFilter,
    page,
    limit: viewMode === "compact" ? 48 : 24,
    imageType: imageType,
  };

  const { data, isLoading, isError, refetch, isFetching } = useGallery(filters);
  const deletePhoto = useDeletePhoto();

  const handleView = useCallback((photo: GalleryPhoto) => {
    setSelectedPhoto(photo);
  }, []);

  const handlePrevious = useCallback(() => {
    if (!selectedPhoto || !data) return;
    const currentIndex = data.photos.findIndex(p => p.id === selectedPhoto.id);
    if (currentIndex > 0) {
      setSelectedPhoto(data.photos[currentIndex - 1]);
    }
  }, [selectedPhoto, data]);

  const handleNext = useCallback(() => {
    if (!selectedPhoto || !data) return;
    const currentIndex = data.photos.findIndex(p => p.id === selectedPhoto.id);
    if (currentIndex < data.photos.length - 1) {
      setSelectedPhoto(data.photos[currentIndex + 1]);
    }
  }, [selectedPhoto, data]);

  const handleDelete = useCallback((id: string) => {
    deletePhoto.mutate(id);
    if (selectedPhoto?.id === id) {
      setSelectedPhoto(null);
    }
  }, [deletePhoto, selectedPhoto]);

  return (
    <GalleryPagePresenter
      data={data || null}
      isLoading={isLoading}
      isError={isError}
      isFetching={isFetching}
      page={page}
      statusFilter={statusFilter}
      imageType={imageType}
      viewMode={viewMode}
      selectedPhoto={selectedPhoto}
      isDeleting={deletePhoto.isPending}
      deletingPhotoId={deletePhoto.variables}
      onRefresh={refetch}
      onPageChange={setPage}
      onStatusFilterChange={setStatusFilter}
      onImageTypeChange={setImageType}
      onViewModeChange={setViewMode}
      onView={handleView}
      onDelete={handleDelete}
      onCloseLightbox={() => setSelectedPhoto(null)}
      onPrevious={handlePrevious}
      onNext={handleNext}
    />
  );
}

