import { useCallback, useState, useRef } from "react";
import { Upload, Image, X, FolderOpen } from "lucide-react";
import { cn } from "@/lib/utils";
import type { UploadDropzoneProps } from "../model/component/upload-component.types";

export function UploadDropzone({
  onFilesSelected,
  disabled = false,
  maxFiles = 1000,
  accept = "image/*",
  className,
}: UploadDropzoneProps) {
  const [isDragActive, setIsDragActive] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (disabled) return;

    if (e.type === "dragenter" || e.type === "dragover") {
      setIsDragActive(true);
    } else if (e.type === "dragleave") {
      setIsDragActive(false);
    }
  }, [disabled]);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragActive(false);
    
    if (disabled) return;

    const files = e.dataTransfer.files;
    if (files && files.length > 0) {
      // Filter to only image files
      const imageFiles = Array.from(files).filter(file => 
        file.type.startsWith("image/")
      );
      
      if (imageFiles.length > maxFiles) {
        imageFiles.length = maxFiles;
      }
      
      onFilesSelected(imageFiles);
    }
  }, [disabled, maxFiles, onFilesSelected]);

  const handleChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    if (disabled) return;
    
    const files = e.target.files;
    if (files && files.length > 0) {
      onFilesSelected(files);
    }
    
    // Reset input
    if (inputRef.current) {
      inputRef.current.value = "";
    }
  }, [disabled, onFilesSelected]);

  const handleClick = () => {
    if (!disabled) {
      inputRef.current?.click();
    }
  };

  const handleFolderSelect = () => {
    if (!disabled && inputRef.current) {
      inputRef.current.setAttribute("webkitdirectory", "");
      inputRef.current.click();
      inputRef.current.removeAttribute("webkitdirectory");
    }
  };

  return (
    <div
      className={cn(
        "relative border-2 border-dashed rounded-xl transition-all duration-200",
        isDragActive
          ? "border-blue-500 bg-blue-50"
          : "border-gray-300 hover:border-gray-400 bg-gray-50",
        disabled && "opacity-50 cursor-not-allowed",
        className
      )}
      onDragEnter={handleDrag}
      onDragLeave={handleDrag}
      onDragOver={handleDrag}
      onDrop={handleDrop}
    >
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        multiple
        onChange={handleChange}
        className="hidden"
        disabled={disabled}
      />

      <div className="flex flex-col items-center justify-center p-8 text-center">
        {/* Icon */}
        <div
          className={cn(
            "w-16 h-16 rounded-full flex items-center justify-center mb-4 transition-colors",
            isDragActive ? "bg-blue-100" : "bg-gray-100"
          )}
        >
          {isDragActive ? (
            <Image className="w-8 h-8 text-blue-500" />
          ) : (
            <Upload className="w-8 h-8 text-gray-400" />
          )}
        </div>

        {/* Text */}
        <div className="space-y-2">
          {isDragActive ? (
            <p className="text-lg font-medium text-blue-600">
              Drop your images here
            </p>
          ) : (
            <>
              <p className="text-lg font-medium text-gray-700">
                Drag & drop images here
              </p>
              <p className="text-sm text-gray-500">
                or click to browse
              </p>
            </>
          )}
        </div>

        {/* Buttons */}
        <div className="flex items-center gap-3 mt-6">
          <button
            type="button"
            onClick={handleClick}
            disabled={disabled}
            className={cn(
              "px-4 py-2 text-sm font-medium rounded-lg transition-colors",
              "bg-blue-600 text-white hover:bg-blue-700",
              "disabled:opacity-50 disabled:cursor-not-allowed"
            )}
          >
            Select Files
          </button>
          <button
            type="button"
            onClick={handleFolderSelect}
            disabled={disabled}
            className={cn(
              "px-4 py-2 text-sm font-medium rounded-lg transition-colors",
              "bg-gray-100 text-gray-700 hover:bg-gray-200",
              "disabled:opacity-50 disabled:cursor-not-allowed",
              "flex items-center gap-2"
            )}
          >
            <FolderOpen className="w-4 h-4" />
            Select Folder
          </button>
        </div>

        {/* Info */}
        <div className="mt-6 text-xs text-gray-400 space-y-1">
          <p>Supported formats: JPEG, PNG, GIF, WebP, AVIF, TIFF</p>
          <p>Max file size: 50MB per image • Up to {maxFiles} images at once</p>
        </div>
      </div>
    </div>
  );
}

