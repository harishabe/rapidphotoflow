import { useState } from "react";
import { ImageOff, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface ImageWithPlaceholderProps {
  src?: string | null;
  alt: string;
  className?: string;
  placeholderClassName?: string;
  showLoader?: boolean;
  fallbackIcon?: React.ReactNode;
  onError?: () => void;
  onLoad?: () => void;
  [key: string]: any; // Allow other img attributes
}

export function ImageWithPlaceholder({
  src,
  alt,
  className,
  placeholderClassName,
  showLoader = true,
  fallbackIcon,
  onError,
  onLoad,
  ...imgProps
}: ImageWithPlaceholderProps) {
  const [hasError, setHasError] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  const handleError = () => {
    setHasError(true);
    setIsLoading(false);
    onError?.();
  };

  const handleLoad = () => {
    setIsLoading(false);
    onLoad?.();
  };

  if (!src || hasError) {
    return (
      <div
        className={cn(
          "flex flex-col items-center justify-center bg-gray-100 text-gray-400",
          className,
          placeholderClassName
        )}
      >
        {fallbackIcon || <ImageOff className="w-8 h-8" />}
        <span className="text-xs mt-1">Image unavailable</span>
      </div>
    );
  }

  return (
    <div className={cn("relative", className)}>
      {isLoading && showLoader && (
        <div className="absolute inset-0 flex items-center justify-center bg-gray-100">
          <Loader2 className="w-6 h-6 text-gray-300 animate-spin" />
        </div>
      )}
      <img
        src={src}
        alt={alt}
        className={cn(
          "w-full h-full object-cover",
          isLoading && showLoader ? "opacity-0" : "opacity-100",
          className
        )}
        onError={handleError}
        onLoad={handleLoad}
        {...imgProps}
      />
    </div>
  );
}

