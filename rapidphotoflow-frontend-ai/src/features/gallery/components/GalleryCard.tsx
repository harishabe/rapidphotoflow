import { useState } from "react";
import { 
  Download, 
  Trash2, 
  ZoomIn, 
  Image as ImageIcon,
  CheckCircle,
  Clock,
  AlertCircle,
  Loader2,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { GalleryCardProps } from "../model/component/gallery-component.types";

const statusConfig = {
  completed: {
    icon: CheckCircle,
    color: "text-green-500",
    bg: "bg-green-500/10",
  },
  processing: {
    icon: Loader2,
    color: "text-blue-500",
    bg: "bg-blue-500/10",
    animate: true,
  },
  pending: {
    icon: Clock,
    color: "text-yellow-500",
    bg: "bg-yellow-500/10",
  },
  failed: {
    icon: AlertCircle,
    color: "text-red-500",
    bg: "bg-red-500/10",
  },
};

export function GalleryCard({
  photo,
  imageType = "thumbnail",
  onView,
  onDelete,
  isDeleting,
}: GalleryCardProps) {
  const [isLoaded, setIsLoaded] = useState(false);
  const [hasError, setHasError] = useState(false);
  
  // Get image URL based on selected image type with fallback
  const getImageUrl = () => {
    switch (imageType) {
      case "thumbnail":
        return photo.thumbnailUrl || photo.optimizedUrl || photo.originalUrl;
      case "optimized":
        return photo.optimizedUrl || photo.originalUrl;
      case "original":
        return photo.originalUrl;
      default:
        return photo.thumbnailUrl || photo.optimizedUrl || photo.originalUrl;
    }
  };
  
  const imageUrl = getImageUrl();
  const status = statusConfig[photo.status];
  const StatusIcon = status.icon;

  const handleDownload = (e: React.MouseEvent) => {
    e.stopPropagation();
    const link = document.createElement("a");
    link.href = photo.originalUrl;
    link.download = photo.originalName || photo.filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm("Are you sure you want to delete this photo?")) {
      onDelete(photo.id);
    }
  };

  return (
    <div
      className="group relative bg-white rounded-xl overflow-hidden shadow-sm border border-gray-100 hover:shadow-lg hover:border-gray-200 transition-all duration-300 cursor-pointer"
      onClick={() => onView(photo)}
    >
      {/* Image Container */}
      <div className="aspect-square relative bg-gray-100 overflow-hidden">
        {!isLoaded && !hasError && (
          <div className="absolute inset-0 flex items-center justify-center">
            <Loader2 className="w-8 h-8 text-gray-300 animate-spin" />
          </div>
        )}
        
        {hasError ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center text-gray-400">
            <ImageIcon className="w-12 h-12 mb-2" />
            <span className="text-xs">Failed to load</span>
          </div>
        ) : (
          <img
            src={imageUrl}
            alt={photo.originalName}
            className={cn(
              "w-full h-full object-cover transition-all duration-500",
              "group-hover:scale-105",
              isLoaded ? "opacity-100" : "opacity-0"
            )}
            onLoad={() => setIsLoaded(true)}
            onError={() => setHasError(true)}
          />
        )}

        {/* Status Badge */}
        <div className={cn(
          "absolute top-2 left-2 px-2 py-1 rounded-full flex items-center gap-1",
          status.bg
        )}>
          <StatusIcon className={cn("w-3 h-3", status.color, 'animate' in status && status.animate && "animate-spin")} />
          <span className={cn("text-xs font-medium capitalize", status.color)}>
            {photo.status}
          </span>
        </div>

        {/* Hover Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300">
          {/* Actions */}
          <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between">
            <button
              onClick={(e) => { e.stopPropagation(); onView(photo); }}
              className="p-2 rounded-full bg-white/90 hover:bg-white text-gray-700 transition-colors"
              title="View"
            >
              <ZoomIn className="w-4 h-4" />
            </button>
            
            <div className="flex gap-2">
              <button
                onClick={handleDownload}
                className="p-2 rounded-full bg-white/90 hover:bg-white text-gray-700 transition-colors"
                title="Download"
              >
                <Download className="w-4 h-4" />
              </button>
              <button
                onClick={handleDelete}
                disabled={isDeleting}
                className="p-2 rounded-full bg-red-500/90 hover:bg-red-500 text-white transition-colors disabled:opacity-50"
                title="Delete"
              >
                {isDeleting ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Trash2 className="w-4 h-4" />
                )}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Info */}
      <div className="p-3">
        <h3 className="text-sm font-medium text-gray-900 truncate" title={photo.originalName || photo.filename}>
          {photo.originalName || photo.filename}
        </h3>
        <div className="flex items-center justify-between mt-1">
          <span className="text-xs text-gray-500">
            {photo.width && photo.height ? `${photo.width} × ${photo.height}` : "—"}
          </span>
          <span className="text-xs text-gray-400">
            {formatFileSize(Number(photo.size) || 0)}
          </span>
        </div>
      </div>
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

