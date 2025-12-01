import { useCallback, useState } from "react";
import { FileImage, CloudUpload, X, HelpCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import { Progress } from "@/lib/ui/progress";
import { Button } from "@/lib/ui/button";
import type { UploadDropzoneProps } from "../model/component/photo-component.types";

export function UploadDropzone({
  onFilesSelected: (files: File[]) => void;
  uploads: UploadProgress[];
  isUploading: boolean;
  maxFiles?: number;
  acceptedTypes?: string[];
  onCancel?: () => void;
  onNext?: () => void;
}

export function UploadDropzone({
  onFilesSelected,
  uploads,
  isUploading,
  maxFiles = 50,
  acceptedTypes = ["image/jpeg", "image/png", "image/webp", "image/heic"],
  onCancel,
  onNext,
}: UploadDropzoneProps) {
  const [isDragActive, setIsDragActive] = useState(false);

  const handleDragEnter = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragActive(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragActive(false);
  }, []);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      setIsDragActive(false);

      const droppedFiles = Array.from(e.dataTransfer.files).filter((file) =>
        acceptedTypes.includes(file.type)
      );

      if (droppedFiles.length > 0) {
        onFilesSelected(droppedFiles.slice(0, maxFiles));
      }
    },
    [acceptedTypes, maxFiles, onFilesSelected]
  );

  const handleFileInput = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const selectedFiles = e.target.files ? Array.from(e.target.files) : [];
      if (selectedFiles.length > 0) {
        onFilesSelected(selectedFiles.slice(0, maxFiles));
      }
      e.target.value = "";
    },
    [maxFiles, onFilesSelected]
  );

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return bytes + " B";
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
    return (bytes / (1024 * 1024)).toFixed(1) + " MB";
  };

  const handleRemoveFile = (fileId: string) => {
    // This would need to be implemented in parent component
  };

  return (
    <div className="bg-white rounded-lg border border-gray-200 shadow-sm">
      {/* Header */}
      <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
        <h2 className="text-lg font-semibold text-gray-900">Upload file</h2>
        <button className="text-gray-400 hover:text-gray-600">
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Content */}
      <div className="p-6">
        {/* Drop Area */}
        <div
          onDragEnter={handleDragEnter}
          onDragLeave={handleDragLeave}
          onDragOver={handleDragOver}
          onDrop={handleDrop}
          className={cn(
            "relative border-2 border-dashed rounded-lg p-10 text-center transition-colors",
            isDragActive
              ? "border-teal-500 bg-teal-50"
              : "border-gray-300 hover:border-gray-400"
          )}
        >
          <input
            type="file"
            multiple
            accept={acceptedTypes.join(",")}
            onChange={handleFileInput}
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
            disabled={isUploading}
          />

          <div className="flex flex-col items-center">
            {/* File Icon with Upload Badge */}
            <div className="relative mb-4">
              <div className="w-16 h-20 relative">
                {/* File shape */}
                <svg viewBox="0 0 64 80" fill="none" className="w-full h-full">
                  <path
                    d="M4 8C4 5.79086 5.79086 4 8 4H40L60 24V72C60 74.2091 58.2091 76 56 76H8C5.79086 76 4 74.2091 4 72V8Z"
                    fill="#E8F4FC"
                    stroke="#B8D4E8"
                    strokeWidth="2"
                  />
                  <path
                    d="M40 4V20C40 22.2091 41.7909 24 44 24H60"
                    stroke="#B8D4E8"
                    strokeWidth="2"
                  />
                </svg>
              </div>
              {/* Cloud upload badge */}
              <div className="absolute -bottom-1 -right-1 w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center">
                <CloudUpload className="w-4 h-4 text-white" />
              </div>
            </div>

            {/* Text */}
            <p className="text-gray-600 text-sm">
              Drag and Drop file here or{" "}
              <span className="text-blue-600 font-medium cursor-pointer hover:underline">
                Choose file
              </span>
            </p>
          </div>
        </div>

        {/* Supported formats info */}
        <div className="flex items-center justify-between mt-4 text-xs text-gray-500">
          <span>Supported formats: JPG, PNG, WebP, HEIC</span>
          <span>Maximum size: 25MB</span>
        </div>

        {/* Upload Progress List */}
        {uploads.length > 0 && (
          <div className="mt-6 space-y-3">
            {uploads.map((upload) => (
              <div
                key={upload.fileId}
                className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg"
              >
                {/* File icon */}
                <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center flex-shrink-0">
                  <FileImage className="w-5 h-5 text-green-600" />
                </div>

                {/* File info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-1">
                    <p className="text-sm font-medium text-gray-900 truncate">
                      {upload.filename}
                    </p>
                    <button
                      onClick={() => handleRemoveFile(upload.fileId)}
                      className="text-gray-400 hover:text-gray-600 ml-2"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                  
                  {upload.status === "uploading" && (
                    <div className="flex items-center gap-3">
                      <Progress value={upload.progress} className="h-2 flex-1" />
                      <span className="text-xs text-gray-500 w-8">{upload.progress}%</span>
                    </div>
                  )}
                  
                  {upload.status === "completed" && (
                    <p className="text-xs text-green-600">Upload complete</p>
                  )}
                  
                  {upload.status === "failed" && (
                    <p className="text-xs text-red-600">{upload.errorMessage || "Upload failed"}</p>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between px-6 py-4 border-t border-gray-200 bg-gray-50 rounded-b-lg">
        <button className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-700">
          <HelpCircle className="w-4 h-4" />
          Help Center
        </button>
        <div className="flex items-center gap-3">
          <Button variant="outline" onClick={onCancel}>
            Cancel
          </Button>
          <Button 
            disabled={uploads.length === 0 || uploads.some(u => u.status === "uploading")}
            onClick={onNext}
          >
            Next
          </Button>
        </div>
      </div>
    </div>
  );
}
