import { useState } from "react";
import {
  X,
  Heart,
  Star,
  MapPin,
  Users,
  Calendar,
  Camera,
  Download,
  Share2,
  ChevronLeft,
  ChevronRight,
  Tag,
  Check,
  XCircle,
  Info,
  ImageOff,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/lib/ui/button";
import { Badge } from "@/lib/ui/badge";
import { Textarea } from "@/lib/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/lib/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/lib/ui/tabs";
import { ScrollArea } from "@/lib/ui/scroll-area";
import { ImageWithPlaceholder } from "@/lib/components/ImageWithPlaceholder";
import type { PhotoDetailDialogProps } from "../model/component/photo-component.types";
import { EVENT_LABELS, EVENT_COLORS } from "../enum/EventType";

export function PhotoDetailDialog({
  photo: Photo | null;
  isOpen: boolean;
  onClose: () => void;
  onApprove?: (photoId: string, notes?: string) => void;
  onReject?: (photoId: string, notes?: string) => void;
  onFavoriteToggle?: (photoId: string, isFavorite: boolean) => void;
  onRatingChange?: (photoId: string, rating: number) => void;
  onPrevious?: () => void;
  onNext?: () => void;
  hasPrevious?: boolean;
  hasNext?: boolean;
}

export function PhotoDetailDialog({
  photo,
  isOpen,
  onClose,
  onApprove,
  onReject,
  onFavoriteToggle,
  onRatingChange,
  onPrevious,
  onNext,
  hasPrevious = false,
  hasNext = false,
}: PhotoDetailDialogProps) {
  const [reviewNotes, setReviewNotes] = useState("");
  const [hoveredRating, setHoveredRating] = useState<number | null>(null);

  if (!photo) return null;

  const displayRating = hoveredRating ?? photo.rating ?? 0;

  const handleApprove = () => {
    onApprove?.(photo.id, reviewNotes);
    setReviewNotes("");
  };

  const handleReject = () => {
    onReject?.(photo.id, reviewNotes);
    setReviewNotes("");
  };

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-6xl h-[90vh] p-0 gap-0 overflow-hidden">
        <div className="flex h-full">
          {/* Left: Image Preview */}
          <div className="flex-1 relative bg-black flex items-center justify-center">
            <ImageWithPlaceholder
              src={photo.previewUrl || photo.originalUrl}
              alt={photo.filename}
              className="max-w-full max-h-full object-contain"
              placeholderClassName="bg-black/50"
              fallbackIcon={
                <div className="flex flex-col items-center justify-center text-white/50">
                  <ImageOff className="w-16 h-16 mb-2" />
                  <span className="text-sm">Image unavailable</span>
                </div>
              }
            />

            {/* Navigation Buttons */}
            {hasPrevious && (
              <Button
                variant="ghost"
                size="icon"
                onClick={onPrevious}
                className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/50 text-white hover:bg-black/70"
              >
                <ChevronLeft className="w-6 h-6" />
              </Button>
            )}
            {hasNext && (
              <Button
                variant="ghost"
                size="icon"
                onClick={onNext}
                className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/50 text-white hover:bg-black/70"
              >
                <ChevronRight className="w-6 h-6" />
              </Button>
            )}

            {/* Top Actions */}
            <div className="absolute top-4 left-4 right-4 flex items-center justify-between">
              <Badge
                variant="outline"
                className={cn(
                  "bg-black/50 border-0 text-white",
                  photo.status === "approved" && "bg-emerald-500/80",
                  photo.status === "rejected" && "bg-red-500/80"
                )}
              >
                {photo.status.charAt(0).toUpperCase() + photo.status.slice(1)}
              </Badge>

              <div className="flex items-center gap-2">
                <Button
                  variant="ghost"
                  size="icon"
                  className="w-9 h-9 rounded-full bg-black/50 text-white hover:bg-black/70"
                >
                  <Download className="w-4 h-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  className="w-9 h-9 rounded-full bg-black/50 text-white hover:bg-black/70"
                >
                  <Share2 className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </div>

          {/* Right: Details Panel */}
          <div className="w-96 border-l flex flex-col bg-white">
            <DialogHeader className="p-4 border-b">
              <div className="flex items-start justify-between">
                <div className="space-y-1 pr-8">
                  <DialogTitle className="text-lg">{photo.filename}</DialogTitle>
                  <p className="text-sm text-gray-500">
                    {new Date(photo.uploadedAt).toLocaleDateString("en-US", {
                      year: "numeric",
                      month: "long",
                      day: "numeric",
                    })}
                  </p>
                </div>
                <button
                  onClick={() => onFavoriteToggle?.(photo.id, !photo.isFavorite)}
                  className={cn(
                    "p-2 rounded-lg transition-colors",
                    photo.isFavorite
                      ? "text-red-500 bg-red-50"
                      : "text-gray-400 hover:text-red-500 hover:bg-red-50"
                  )}
                >
                  <Heart
                    className={cn("w-5 h-5", photo.isFavorite && "fill-current")}
                  />
                </button>
              </div>

              {/* Rating */}
              <div className="flex items-center gap-1 mt-2">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    onClick={() => onRatingChange?.(photo.id, star)}
                    onMouseEnter={() => setHoveredRating(star)}
                    onMouseLeave={() => setHoveredRating(null)}
                    className="p-0.5"
                  >
                    <Star
                      className={cn(
                        "w-5 h-5 transition-colors",
                        star <= displayRating
                          ? "text-amber-400 fill-amber-400"
                          : "text-gray-200 hover:text-amber-200"
                      )}
                    />
                  </button>
                ))}
              </div>
            </DialogHeader>

            <ScrollArea className="flex-1">
              <Tabs defaultValue="info" className="w-full">
                <TabsList className="w-full justify-start rounded-none border-b bg-transparent h-auto p-0">
                  <TabsTrigger
                    value="info"
                    className="rounded-none border-b-2 border-transparent data-[state=active]:border-arbor-green data-[state=active]:bg-transparent px-4 py-3"
                  >
                    Info
                  </TabsTrigger>
                  <TabsTrigger
                    value="people"
                    className="rounded-none border-b-2 border-transparent data-[state=active]:border-arbor-green data-[state=active]:bg-transparent px-4 py-3"
                  >
                    People ({photo.people.length})
                  </TabsTrigger>
                  <TabsTrigger
                    value="review"
                    className="rounded-none border-b-2 border-transparent data-[state=active]:border-arbor-green data-[state=active]:bg-transparent px-4 py-3"
                  >
                    Review
                  </TabsTrigger>
                </TabsList>

                <TabsContent value="info" className="p-4 space-y-6 mt-0">
                  {/* Event Type */}
                  {photo.eventType && (
                    <div className="space-y-2">
                      <h4 className="text-sm font-medium text-gray-700 flex items-center gap-2">
                        <Calendar className="w-4 h-4" />
                        Event Type
                      </h4>
                      <Badge
                        variant="outline"
                        className={cn("text-sm", EVENT_COLORS[photo.eventType])}
                      >
                        {EVENT_LABELS[photo.eventType]}
                      </Badge>
                    </div>
                  )}

                  {/* Location */}
                  {photo.location && (
                    <div className="space-y-2">
                      <h4 className="text-sm font-medium text-gray-700 flex items-center gap-2">
                        <MapPin className="w-4 h-4" />
                        Location
                      </h4>
                      <p className="text-sm text-gray-600">
                        {photo.location.name}
                        {photo.location.city && `, ${photo.location.city}`}
                        {photo.location.country && `, ${photo.location.country}`}
                      </p>
                    </div>
                  )}

                  {/* Tags */}
                  {photo.tags.length > 0 && (
                    <div className="space-y-2">
                      <h4 className="text-sm font-medium text-gray-700 flex items-center gap-2">
                        <Tag className="w-4 h-4" />
                        Tags
                      </h4>
                      <div className="flex flex-wrap gap-1">
                        {photo.tags.map((tag) => (
                          <Badge key={tag} variant="secondary" className="text-xs">
                            {tag}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Technical Details */}
                  <div className="space-y-2">
                    <h4 className="text-sm font-medium text-gray-700 flex items-center gap-2">
                      <Camera className="w-4 h-4" />
                      Technical Details
                    </h4>
                    <div className="grid grid-cols-2 gap-2 text-sm">
                      <div className="bg-gray-50 rounded-lg p-2">
                        <p className="text-gray-500 text-xs">Dimensions</p>
                        <p className="font-medium">
                          {photo.metadata.width} × {photo.metadata.height}
                        </p>
                      </div>
                      <div className="bg-gray-50 rounded-lg p-2">
                        <p className="text-gray-500 text-xs">File Size</p>
                        <p className="font-medium">
                          {formatFileSize(photo.metadata.fileSize)}
                        </p>
                      </div>
                      {photo.metadata.camera && (
                        <div className="bg-gray-50 rounded-lg p-2">
                          <p className="text-gray-500 text-xs">Camera</p>
                          <p className="font-medium">{photo.metadata.camera}</p>
                        </div>
                      )}
                      {photo.metadata.aperture && (
                        <div className="bg-gray-50 rounded-lg p-2">
                          <p className="text-gray-500 text-xs">Aperture</p>
                          <p className="font-medium">{photo.metadata.aperture}</p>
                        </div>
                      )}
                      {photo.metadata.shutterSpeed && (
                        <div className="bg-gray-50 rounded-lg p-2">
                          <p className="text-gray-500 text-xs">Shutter</p>
                          <p className="font-medium">{photo.metadata.shutterSpeed}</p>
                        </div>
                      )}
                      {photo.metadata.iso && (
                        <div className="bg-gray-50 rounded-lg p-2">
                          <p className="text-gray-500 text-xs">ISO</p>
                          <p className="font-medium">{photo.metadata.iso}</p>
                        </div>
                      )}
                    </div>
                  </div>
                </TabsContent>

                <TabsContent value="people" className="p-4 mt-0">
                  {photo.people.length === 0 ? (
                    <div className="text-center py-8">
                      <Users className="w-12 h-12 text-gray-200 mx-auto mb-3" />
                      <p className="text-gray-500">No people detected</p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {photo.people.map((person) => (
                        <div
                          key={person.id}
                          className="flex items-center gap-3 p-3 rounded-xl bg-gray-50"
                        >
                          {person.thumbnailUrl ? (
                            <img
                              src={person.thumbnailUrl}
                              alt={person.name}
                              className="w-12 h-12 rounded-full object-cover"
                            />
                          ) : (
                            <div className="w-12 h-12 rounded-full bg-violet-100 flex items-center justify-center">
                              <span className="text-lg font-medium text-violet-600">
                                {person.name.charAt(0)}
                              </span>
                            </div>
                          )}
                          <div className="flex-1">
                            <p className="font-medium text-gray-900">{person.name}</p>
                            <p className="text-sm text-gray-500">
                              {Math.round(person.confidence * 100)}% confidence
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </TabsContent>

                <TabsContent value="review" className="p-4 mt-0 space-y-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-700">
                      Review Notes
                    </label>
                    <Textarea
                      placeholder="Add notes about this photo..."
                      value={reviewNotes}
                      onChange={(e) => setReviewNotes(e.target.value)}
                      className="min-h-24 resize-none"
                    />
                  </div>

                  {photo.notes && (
                    <div className="p-3 rounded-lg bg-gray-50 space-y-1">
                      <p className="text-xs font-medium text-gray-500">Previous Notes</p>
                      <p className="text-sm text-gray-700">{photo.notes}</p>
                    </div>
                  )}

                  <div className="flex gap-3">
                    <Button
                      onClick={handleApprove}
                      className="flex-1 bg-emerald-600 hover:bg-emerald-700"
                    >
                      <Check className="w-4 h-4 mr-2" />
                      Approve
                    </Button>
                    <Button
                      onClick={handleReject}
                      variant="outline"
                      className="flex-1 border-red-200 text-red-600 hover:bg-red-50"
                    >
                      <XCircle className="w-4 h-4 mr-2" />
                      Reject
                    </Button>
                  </div>
                </TabsContent>
              </Tabs>
            </ScrollArea>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

