import { useState } from "react";
import { Heart, Star, MoreVertical, Eye, Trash2, Tag, MapPin, Users, Check } from "lucide-react";
import { cn } from "@/lib/utils";
import { Badge } from "@/lib/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/lib/ui/dropdown-menu";
import { Checkbox } from "@/lib/ui/checkbox";
import { ImageWithPlaceholder } from "@/lib/components/ImageWithPlaceholder";
import type { PhotoCardProps } from "../model/component/photo-component.types";
import { EVENT_LABELS, EVENT_COLORS } from "../enum/EventType";

export function PhotoCard({
  photo: Photo;
  isSelected?: boolean;
  selectable?: boolean;
  onSelect?: (photoId: string, selected: boolean) => void;
  onView?: (photo: Photo) => void;
  onFavoriteToggle?: (photoId: string, isFavorite: boolean) => void;
  onDelete?: (photoId: string) => void;
  onApprove?: (photoId: string) => void;
  onReject?: (photoId: string) => void;
}

export function PhotoCard({
  photo,
  isSelected = false,
  selectable = false,
  onSelect,
  onView,
  onFavoriteToggle,
  onDelete,
  onApprove,
  onReject,
}: PhotoCardProps) {
  const [isHovered, setIsHovered] = useState(false);
  const [imageLoaded, setImageLoaded] = useState(false);

  const handleFavoriteClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    onFavoriteToggle?.(photo.id, !photo.isFavorite);
  };

  const handleSelectClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    onSelect?.(photo.id, !isSelected);
  };

  return (
    <div
      className={cn(
        "group relative rounded-xl overflow-hidden bg-gray-100 transition-all duration-300",
        "hover:shadow-xl hover:shadow-black/10 hover:-translate-y-1",
        isSelected && "ring-2 ring-arbor-green ring-offset-2"
      )}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onClick={() => onView?.(photo)}
    >
      {/* Image Container */}
      <div className="aspect-[4/3] relative overflow-hidden cursor-pointer">
        {/* Placeholder shimmer */}
        {!imageLoaded && (
          <div className="absolute inset-0 bg-gradient-to-r from-gray-200 via-gray-100 to-gray-200 animate-pulse" />
        )}

        <img
          src={photo.thumbnailUrl}
          alt={photo.filename}
          className={cn(
            "w-full h-full object-cover transition-transform duration-500",
            "group-hover:scale-105",
            imageLoaded ? "opacity-100" : "opacity-0"
          )}
          onLoad={() => setImageLoaded(true)}
        />

        {/* Hover Overlay */}
        <div
          className={cn(
            "absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/20",
            "transition-opacity duration-300",
            isHovered ? "opacity-100" : "opacity-0"
          )}
        />

        {/* Top Actions */}
        <div
          className={cn(
            "absolute top-2 left-2 right-2 flex items-center justify-between",
            "transition-all duration-300",
            isHovered ? "opacity-100 translate-y-0" : "opacity-0 -translate-y-2"
          )}
        >
          {selectable ? (
            <div
              onClick={handleSelectClick}
              className={cn(
                "w-6 h-6 rounded-md flex items-center justify-center cursor-pointer transition-colors",
                isSelected
                  ? "bg-arbor-green text-white"
                  : "bg-white/90 hover:bg-white text-gray-600"
              )}
            >
              {isSelected && <Check className="w-4 h-4" />}
            </div>
          ) : (
            <div />
          )}

          <div className="flex items-center gap-1">
            <button
              onClick={handleFavoriteClick}
              className={cn(
                "w-8 h-8 rounded-lg flex items-center justify-center transition-colors",
                photo.isFavorite
                  ? "bg-red-500 text-white"
                  : "bg-white/90 hover:bg-white text-gray-600"
              )}
            >
              <Heart
                className={cn("w-4 h-4", photo.isFavorite && "fill-current")}
              />
            </button>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  onClick={(e) => e.stopPropagation()}
                  className="w-8 h-8 rounded-lg bg-white/90 hover:bg-white text-gray-600 flex items-center justify-center transition-colors"
                >
                  <MoreVertical className="w-4 h-4" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48">
                <DropdownMenuItem onClick={() => onView?.(photo)}>
                  <Eye className="w-4 h-4 mr-2" />
                  View Details
                </DropdownMenuItem>
                {onApprove && (
                  <DropdownMenuItem onClick={() => onApprove(photo.id)}>
                    <Check className="w-4 h-4 mr-2 text-emerald-500" />
                    Approve
                  </DropdownMenuItem>
                )}
                {onReject && (
                  <DropdownMenuItem onClick={() => onReject(photo.id)}>
                    <Tag className="w-4 h-4 mr-2 text-amber-500" />
                    Reject
                  </DropdownMenuItem>
                )}
                <DropdownMenuSeparator />
                {onDelete && (
                  <DropdownMenuItem
                    onClick={() => onDelete(photo.id)}
                    className="text-red-600 focus:text-red-600"
                  >
                    <Trash2 className="w-4 h-4 mr-2" />
                    Delete
                  </DropdownMenuItem>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>

        {/* Bottom Info */}
        <div
          className={cn(
            "absolute bottom-0 left-0 right-0 p-3",
            "transition-all duration-300",
            isHovered ? "opacity-100 translate-y-0" : "opacity-0 translate-y-2"
          )}
        >
          <div className="flex items-center gap-2 flex-wrap">
            {photo.people.length > 0 && (
              <span className="flex items-center gap-1 text-xs text-white/90 bg-black/30 px-2 py-1 rounded-full">
                <Users className="w-3 h-3" />
                {photo.people.length}
              </span>
            )}
            {photo.location && (
              <span className="flex items-center gap-1 text-xs text-white/90 bg-black/30 px-2 py-1 rounded-full">
                <MapPin className="w-3 h-3" />
                {photo.location.name}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Card Footer */}
      <div className="p-3 space-y-2 bg-white">
        <div className="flex items-start justify-between gap-2">
          <h4 className="text-sm font-medium text-gray-900 truncate flex-1">
            {photo.filename}
          </h4>
          {photo.rating && (
            <div className="flex items-center gap-0.5 flex-shrink-0">
              {[...Array(5)].map((_, i) => (
                <Star
                  key={i}
                  className={cn(
                    "w-3 h-3",
                    i < photo.rating!
                      ? "text-amber-400 fill-amber-400"
                      : "text-gray-200"
                  )}
                />
              ))}
            </div>
          )}
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {photo.eventType && (
            <Badge
              variant="outline"
              className={cn("text-xs", EVENT_COLORS[photo.eventType])}
            >
              {EVENT_LABELS[photo.eventType]}
            </Badge>
          )}
          <Badge
            variant="outline"
            className={cn(
              "text-xs",
              photo.status === "approved"
                ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                : photo.status === "rejected"
                  ? "bg-red-50 text-red-700 border-red-200"
                  : photo.status === "reviewed"
                    ? "bg-blue-50 text-blue-700 border-blue-200"
                    : "bg-gray-50 text-gray-600 border-gray-200"
            )}
          >
            {photo.status.charAt(0).toUpperCase() + photo.status.slice(1)}
          </Badge>
        </div>
      </div>
    </div>
  );
}

