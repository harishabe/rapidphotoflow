import { useEffect, useCallback } from "react";
import { 
  X, 
  ChevronLeft, 
  ChevronRight, 
  Download, 
  Trash2,
  ZoomIn,
  ZoomOut,
  Info,
  Loader2,
} from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { ImageWithPlaceholder } from "@/lib/components/ImageWithPlaceholder";
import type { LightboxProps } from "../model/component/gallery-component.types";
import type { GalleryPhoto } from "../model/api/gallery-api.types";

export function Lightbox({ 
  photo, 
  photos, 
  imageType = "optimized",
  onClose, 
  onPrevious, 
  onNext,
  onDelete,
}: LightboxProps) {
  const [zoom, setZoom] = useState(1);
  const [showInfo, setShowInfo] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  const currentIndex = photo ? photos.findIndex(p => p.id === photo.id) : -1;
  const hasPrevious = currentIndex > 0;
  const hasNext = currentIndex < photos.length - 1;

  // Get image URL based on selected image type with fallback
  const getImageUrl = (photo: GalleryPhoto): string => {
    switch (imageType) {
      case "thumbnail":
        return photo.thumbnailUrl || photo.optimizedUrl || photo.originalUrl;
      case "optimized":
        return photo.optimizedUrl || photo.originalUrl;
      case "original":
        return photo.originalUrl;
      default:
        return photo.optimizedUrl || photo.originalUrl;
    }
  };

  // Keyboard navigation
  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    switch (e.key) {
      case "Escape":
        onClose();
        break;
      case "ArrowLeft":
        if (hasPrevious) onPrevious();
        break;
      case "ArrowRight":
        if (hasNext) onNext();
        break;
      case "+":
      case "=":
        setZoom(z => Math.min(z + 0.25, 3));
        break;
      case "-":
        setZoom(z => Math.max(z - 0.25, 0.5));
        break;
      case "0":
        setZoom(1);
        break;
      case "i":
        setShowInfo(s => !s);
        break;
    }
  }, [onClose, onPrevious, onNext, hasPrevious, hasNext]);

  useEffect(() => {
    if (photo) {
      document.addEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "hidden";
      setIsLoading(true);
      setZoom(1);
    }
    
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "";
    };
  }, [photo, handleKeyDown]);

  if (!photo) return null;

  const imageUrl = getImageUrl(photo);

  const handleDownload = () => {
    const link = document.createElement("a");
    link.href = photo.originalUrl;
    link.download = photo.originalName || photo.filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleDelete = () => {
    if (confirm("Are you sure you want to delete this photo?")) {
      onDelete(photo.id);
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/95 flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between p-4 text-white">
        <div className="flex items-center gap-4">
          <span className="text-sm text-gray-400">
            {currentIndex + 1} / {photos.length}
          </span>
          <span className="text-sm font-medium truncate max-w-[300px]">
            {photo.originalName}
          </span>
        </div>

        <div className="flex items-center gap-2">
          {/* Zoom Controls */}
          <button
            onClick={() => setZoom(z => Math.max(z - 0.25, 0.5))}
            className="p-2 rounded-lg hover:bg-white/10 transition-colors"
            title="Zoom out (-)"
          >
            <ZoomOut className="w-5 h-5" />
          </button>
          <span className="text-sm w-16 text-center">{Math.round(zoom * 100)}%</span>
          <button
            onClick={() => setZoom(z => Math.min(z + 0.25, 3))}
            className="p-2 rounded-lg hover:bg-white/10 transition-colors"
            title="Zoom in (+)"
          >
            <ZoomIn className="w-5 h-5" />
          </button>
          
          <div className="w-px h-6 bg-white/20 mx-2" />
          
          {/* Actions */}
          <button
            onClick={() => setShowInfo(s => !s)}
            className={cn(
              "p-2 rounded-lg transition-colors",
              showInfo ? "bg-white/20" : "hover:bg-white/10"
            )}
            title="Info (i)"
          >
            <Info className="w-5 h-5" />
          </button>
          <button
            onClick={handleDownload}
            className="p-2 rounded-lg hover:bg-white/10 transition-colors"
            title="Download"
          >
            <Download className="w-5 h-5" />
          </button>
          <button
            onClick={handleDelete}
            className="p-2 rounded-lg hover:bg-red-500/50 transition-colors text-red-400"
            title="Delete"
          >
            <Trash2 className="w-5 h-5" />
          </button>
          
          <div className="w-px h-6 bg-white/20 mx-2" />
          
          <button
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-white/10 transition-colors"
            title="Close (Esc)"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 relative flex items-center justify-center overflow-hidden">
        {/* Previous Button */}
        {hasPrevious && (
          <button
            onClick={onPrevious}
            className="absolute left-4 z-10 p-3 rounded-full bg-black/50 hover:bg-black/70 text-white transition-colors"
          >
            <ChevronLeft className="w-8 h-8" />
          </button>
        )}

        {/* Image */}
        <div 
          className="relative max-w-full max-h-full flex items-center justify-center"
          style={{ 
            transform: `scale(${zoom})`,
            transition: "transform 0.2s ease-out",
          }}
        >
          <ImageWithPlaceholder
            src={imageUrl}
            alt={photo.originalName}
            className="max-w-[90vw] max-h-[80vh] object-contain"
            placeholderClassName="bg-black/50"
            showLoader={isLoading}
            onLoad={() => setIsLoading(false)}
            draggable={false}
            fallbackIcon={
              <div className="flex flex-col items-center justify-center text-white/50">
                <Loader2 className="w-12 h-12 mb-2" />
                <span className="text-sm">Image unavailable</span>
              </div>
            }
          />
        </div>

        {/* Next Button */}
        {hasNext && (
          <button
            onClick={onNext}
            className="absolute right-4 z-10 p-3 rounded-full bg-black/50 hover:bg-black/70 text-white transition-colors"
          >
            <ChevronRight className="w-8 h-8" />
          </button>
        )}

        {/* Info Panel */}
        {showInfo && (
          <div className="absolute right-4 top-4 w-72 bg-black/80 backdrop-blur-sm rounded-xl p-4 text-white text-sm">
            <h3 className="font-semibold mb-3 text-lg">Photo Details</h3>
            
            <div className="space-y-2">
              <InfoRow label="Filename" value={photo.originalName || photo.filename} />
              <InfoRow label="Dimensions" value={photo.width && photo.height ? `${photo.width} × ${photo.height}` : "—"} />
              <InfoRow label="Size" value={formatFileSize(Number(photo.size) || 0)} />
              <InfoRow label="Type" value={photo.mimeType || "—"} />
              <InfoRow label="Status" value={photo.status} />
              {photo.metadata?.format && (
                <InfoRow label="Format" value={photo.metadata.format} />
              )}
              {photo.metadata?.processingTime && (
                <InfoRow 
                  label="Processing" 
                  value={`${photo.metadata.processingTime}ms`} 
                />
              )}
              <InfoRow 
                label="Uploaded" 
                value={new Date(photo.createdAt).toLocaleDateString()} 
              />
            </div>
          </div>
        )}
      </div>

      {/* Thumbnail Strip */}
      <div className="h-20 bg-black/50 backdrop-blur-sm border-t border-white/10 flex items-center justify-center gap-2 px-4 overflow-x-auto">
        {photos.map((p, index) => (
          <button
            key={p.id}
            onClick={() => {
              const diff = index - currentIndex;
              if (diff < 0) {
                for (let i = 0; i < Math.abs(diff); i++) onPrevious();
              } else if (diff > 0) {
                for (let i = 0; i < diff; i++) onNext();
              }
            }}
            className={cn(
              "w-14 h-14 rounded-lg overflow-hidden flex-shrink-0 transition-all",
              p.id === photo.id 
                ? "ring-2 ring-white scale-110" 
                : "opacity-50 hover:opacity-100"
            )}
          >
            <img
              src={getImageUrl(p)}
              alt=""
              className="w-full h-full object-cover"
            />
          </button>
        ))}
      </div>
    </div>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between">
      <span className="text-gray-400">{label}</span>
      <span className="text-right truncate max-w-[160px]" title={value}>
        {value}
      </span>
    </div>
  );
}

function formatFileSize(bytes: number): string {
  if (bytes === 0 || !bytes || isNaN(bytes)) return "0 B";
  
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  
  // Handle very large numbers
  if (i >= sizes.length) {
    return `${(bytes / Math.pow(k, sizes.length - 1)).toFixed(2)} ${sizes[sizes.length - 1]}`;
  }
  
  const value = bytes / Math.pow(k, i);
  
  // Format based on size
  if (i === 0) {
    // Bytes - no decimal places
    return `${Math.round(value)} ${sizes[i]}`;
  } else if (i === 1) {
    // KB - 1 decimal place
    return `${value.toFixed(1)} ${sizes[i]}`;
  } else if (i === 2) {
    // MB - 1 decimal place
    return `${value.toFixed(1)} ${sizes[i]}`;
  } else {
    // GB, TB - 2 decimal places
    return `${value.toFixed(2)} ${sizes[i]}`;
  }
}

