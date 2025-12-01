import { useEffect, useState } from "react";
import { Loader2, ImageOff, RefreshCw, ArrowRight } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/lib/ui/button";
import { cn } from "@/lib/utils";
import { ImageWithPlaceholder } from "@/lib/components/ImageWithPlaceholder";
import { fetchMyPhotos } from "@/features/gallery/api/gallery-api";
import { env } from "@/app/config/env";
import type { GalleryPhoto } from "@/features/gallery/model/api/gallery-api.types";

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

const formatFileSize = (bytes: number): string => {
  if (bytes === 0 || !bytes || isNaN(bytes)) return "0 B";
  
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  
  if (i >= sizes.length) {
    return `${(bytes / Math.pow(k, sizes.length - 1)).toFixed(2)} ${sizes[sizes.length - 1]}`;
  }
  
  const value = bytes / Math.pow(k, i);
  
  if (i === 0) {
    return `${Math.round(value)} ${sizes[i]}`;
  } else if (i === 1) {
    return `${value.toFixed(1)} ${sizes[i]}`;
  } else {
    return `${value.toFixed(2)} ${sizes[i]}`;
  }
};

interface UploadedPhotosSidebarProps {
  onRefresh?: () => void;
}

export function UploadedPhotosSidebar({ onRefresh }: UploadedPhotosSidebarProps) {
  const navigate = useNavigate();
  const [photos, setPhotos] = useState<GalleryPhoto[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchPhotos = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const response = await fetchMyPhotos({
        page: 1,
        limit: 20,
        status: 'completed',
        imageType: 'thumbnail',
      });
      setPhotos(response.photos || []);
    } catch (err: any) {
      console.error("Failed to fetch photos:", err);
      setError(err.message || "Failed to load photos");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchPhotos();
    
    // Refresh every 5 seconds to show newly uploaded photos
    const interval = setInterval(fetchPhotos, 5000);
    return () => clearInterval(interval);
  }, []);

  const handleRefresh = () => {
    fetchPhotos();
    onRefresh?.();
  };

  return (
    <div className="w-full bg-white rounded-2xl shadow-sm border border-gray-200 h-[calc(100vh-8rem)] overflow-hidden flex flex-col">
      {/* Header */}
      <div className="p-6 border-b border-gray-200">
        <div className="flex items-center justify-between mb-2">
          <div>
            <h2 className="text-xl font-semibold text-gray-900 mb-1">Uploaded Photos</h2>
            <p className="text-sm text-gray-500">
              {photos.length} {photos.length === 1 ? "photo" : "photos"} uploaded
            </p>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={handleRefresh}
            disabled={isLoading}
            className="h-8 w-8 p-0"
          >
            <RefreshCw className={cn("w-4 h-4", isLoading && "animate-spin")} />
          </Button>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {isLoading && photos.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12">
            <Loader2 className="w-8 h-8 text-gray-400 animate-spin mb-2" />
            <p className="text-sm text-gray-500">Loading photos...</p>
          </div>
        ) : error ? (
          <div className="flex flex-col items-center justify-center py-12">
            <ImageOff className="w-8 h-8 text-gray-400 mb-2" />
            <p className="text-sm text-gray-500">{error}</p>
            <Button
              variant="outline"
              size="sm"
              onClick={handleRefresh}
              className="mt-2"
            >
              Retry
            </Button>
          </div>
        ) : photos.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12">
            <ImageOff className="w-8 h-8 text-gray-400 mb-2" />
            <p className="text-sm text-gray-500">No photos uploaded yet</p>
          </div>
        ) : (
          photos.map((photo) => {
            const imageUrl = normalizeUrl(photo.thumbnailUrl || photo.optimizedUrl || photo.originalUrl);
            const fileName = photo.originalName || photo.filename || "Unknown";
            const fileSize = formatFileSize(photo.size || 0);

            return (
              <div
                key={photo.id}
                className="flex items-start gap-3 p-3 rounded-lg border border-gray-200 hover:border-violet-300 hover:shadow-sm transition-all cursor-pointer group"
              >
                {/* Thumbnail */}
                <div className="flex-shrink-0 w-16 h-16 rounded-lg overflow-hidden bg-gray-100">
                  <ImageWithPlaceholder
                    src={imageUrl}
                    alt={fileName}
                    className="w-full h-full group-hover:scale-105 transition-transform"
                    placeholderClassName="rounded-lg"
                    showLoader={false}
                    fallbackIcon={<ImageOff className="w-6 h-6" />}
                    loading="lazy"
                  />
                </div>

                {/* Details */}
                <div className="flex-1 min-w-0">
                  <h3
                    className="text-sm font-medium text-gray-900 truncate mb-1"
                    title={fileName}
                  >
                    {fileName}
                  </h3>
                  <div className="flex items-center gap-2 text-xs text-gray-500">
                    <span>{fileSize}</span>
                    {photo.width && photo.height && (
                      <>
                        <span>•</span>
                        <span>{photo.width} × {photo.height}</span>
                      </>
                    )}
                  </div>
                  {photo.status && (
                    <div className="mt-1">
                      <span
                        className={cn(
                          "inline-flex items-center px-2 py-0.5 rounded text-xs font-medium",
                          photo.status === "completed"
                            ? "bg-green-100 text-green-700"
                            : photo.status === "processing"
                            ? "bg-blue-100 text-blue-700"
                            : photo.status === "failed"
                            ? "bg-red-100 text-red-700"
                            : "bg-gray-100 text-gray-700"
                        )}
                      >
                        {photo.status}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Footer - More Photos Link */}
      {photos.length > 0 && (
        <div className="p-4 border-t border-gray-200 bg-gray-50">
          <Button
            variant="outline"
            className="w-full justify-between group"
            onClick={() => navigate("/gallery")}
          >
            <span className="text-sm font-medium text-gray-700">View More Photos</span>
            <ArrowRight className="w-4 h-4 text-gray-500 group-hover:text-violet-600 group-hover:translate-x-1 transition-all" />
          </Button>
        </div>
      )}
    </div>
  );
}

