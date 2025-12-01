import { Clock, Heart, Star, CheckCircle2, XCircle, Image } from "lucide-react";
import { cn } from "@/lib/utils";
import { Badge } from "@/lib/ui/badge";
import { ScrollArea } from "@/lib/ui/scroll-area";
import type { RecentPhotosSidebarProps } from "../model/component/photo-component.types";
import { EVENT_LABELS, EVENT_COLORS } from "../enum/EventType";

export function RecentPhotosSidebar({
  photos: Photo[];
  isLoading?: boolean;
  onPhotoClick?: (photo: Photo) => void;
}

export function RecentPhotosSidebar({
  photos,
  isLoading = false,
  onPhotoClick,
}: RecentPhotosSidebarProps) {
  const formatTimeAgo = (dateString: string): string => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);

    if (diffInSeconds < 60) return "Just now";
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m ago`;
    if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h ago`;
    if (diffInSeconds < 604800) return `${Math.floor(diffInSeconds / 86400)}d ago`;
    return date.toLocaleDateString();
  };

  const getStatusIcon = (status: Photo["status"]) => {
    switch (status) {
      case "approved":
        return <CheckCircle2 className="w-3 h-3 text-emerald-500" />;
      case "rejected":
        return <XCircle className="w-3 h-3 text-red-500" />;
      default:
        return null;
    }
  };

  if (isLoading) {
    return (
      <div className="w-80 border-l bg-white flex flex-col">
        <div className="p-4 border-b">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-gray-400" />
            <h3 className="font-semibold text-gray-900">Recent Activity</h3>
          </div>
        </div>
        <div className="p-4 space-y-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="flex gap-3 animate-pulse">
              <div className="w-14 h-14 rounded-lg bg-gray-200" />
              <div className="flex-1 space-y-2">
                <div className="h-4 bg-gray-200 rounded w-3/4" />
                <div className="h-3 bg-gray-100 rounded w-1/2" />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="w-80 border-l bg-white flex flex-col">
      {/* Header */}
      <div className="p-4 border-b">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-violet-500" />
            <h3 className="font-semibold text-gray-900">Recent Activity</h3>
          </div>
          <Badge variant="secondary" className="bg-violet-100 text-violet-700">
            {photos.length}
          </Badge>
        </div>
        <p className="text-xs text-gray-500 mt-1">Latest updated photos</p>
      </div>

      {/* Photo List */}
      <ScrollArea className="flex-1">
        {photos.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
            <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center mb-4">
              <Image className="w-8 h-8 text-gray-300" />
            </div>
            <p className="text-sm text-gray-500">No recent photos</p>
            <p className="text-xs text-gray-400 mt-1">
              Upload some photos to see them here
            </p>
          </div>
        ) : (
          <div className="p-3 space-y-2">
            {photos.map((photo) => (
              <div
                key={photo.id}
                onClick={() => onPhotoClick?.(photo)}
                className={cn(
                  "flex gap-3 p-2 rounded-xl transition-all cursor-pointer",
                  "hover:bg-gray-50 group"
                )}
              >
                {/* Thumbnail */}
                <div className="relative w-14 h-14 rounded-lg overflow-hidden bg-gray-100 flex-shrink-0">
                  <img
                    src={photo.thumbnailUrl}
                    alt={photo.filename}
                    className="w-full h-full object-cover transition-transform group-hover:scale-105"
                  />
                  {photo.isFavorite && (
                    <div className="absolute top-1 right-1">
                      <Heart className="w-3 h-3 text-red-500 fill-red-500" />
                    </div>
                  )}
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-sm font-medium text-gray-900 truncate">
                      {photo.filename}
                    </p>
                    {getStatusIcon(photo.status)}
                  </div>

                  <div className="flex items-center gap-2 mt-1">
                    {photo.eventType && (
                      <Badge
                        variant="outline"
                        className={cn(
                          "text-[10px] px-1.5 py-0 h-4",
                          EVENT_COLORS[photo.eventType]
                        )}
                      >
                        {EVENT_LABELS[photo.eventType]}
                      </Badge>
                    )}
                    {photo.rating && photo.rating > 0 && (
                      <div className="flex items-center gap-0.5">
                        <Star className="w-3 h-3 text-amber-400 fill-amber-400" />
                        <span className="text-[10px] text-gray-500">{photo.rating}</span>
                      </div>
                    )}
                  </div>

                  <div className="flex items-center gap-2 mt-1.5">
                    <span className="text-[10px] text-gray-400">
                      {formatTimeAgo(photo.uploadedAt)}
                    </span>
                    {photo.people.length > 0 && (
                      <span className="text-[10px] text-gray-400">
                        • {photo.people.length} {photo.people.length === 1 ? "person" : "people"}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </ScrollArea>

      {/* Footer Stats */}
      <div className="p-4 border-t bg-gray-50/50">
        <div className="grid grid-cols-3 gap-2 text-center">
          <div>
            <p className="text-lg font-bold text-gray-900">
              {photos.filter((p) => p.status === "approved").length}
            </p>
            <p className="text-[10px] text-gray-500 uppercase tracking-wide">Approved</p>
          </div>
          <div>
            <p className="text-lg font-bold text-gray-900">
              {photos.filter((p) => p.status === "completed").length}
            </p>
            <p className="text-[10px] text-gray-500 uppercase tracking-wide">Pending</p>
          </div>
          <div>
            <p className="text-lg font-bold text-gray-900">
              {photos.filter((p) => p.isFavorite).length}
            </p>
            <p className="text-[10px] text-gray-500 uppercase tracking-wide">Favorites</p>
          </div>
        </div>
      </div>
    </div>
  );
}

