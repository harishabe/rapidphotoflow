import {
  Play,
  Pause,
  Trash2,
  RefreshCw,
  CheckCircle,
  XCircle,
  X,
} from "lucide-react";
import { Button } from "@/lib/ui/button";
import { UploadProgressList } from "./UploadProgressList";
import type { ImageGalleryModalProps } from "../model/component/upload-component.types";

export function ImageGalleryModal({
  files,
  isOpen,
  onClose,
  onStartUpload,
  onRemove,
  onCancelUpload,
  onRetryFailed,
  onClearFiles,
  isUploading,
  hasPending,
  hasFailed,
  hasFiles,
  overallProgress,
  counts
}: ImageGalleryModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-5xl max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Upload Files</h2>
            <p className="text-sm text-gray-500 mt-1">
              {files.length} file{files.length !== 1 ? "s" : ""} ready to upload
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
            aria-label="Close"
          >
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        {/* Overall Progress */}
        {isUploading && (
          <div className="px-6 pt-6">
            <div className="mb-6">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-gray-700">
                  Overall Progress
                </span>
                <span className="text-sm font-bold bg-gradient-to-r from-violet-600 to-purple-600 bg-clip-text text-transparent">
                  {overallProgress}%
                </span>
              </div>
              <div className="w-full h-3 bg-gray-200 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-violet-600 to-purple-600 transition-all duration-300 rounded-full"
                  style={{ width: `${overallProgress}%` }}
                />
              </div>
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="px-6 pb-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            {!isUploading && hasPending && (
              <Button onClick={onStartUpload} className="gap-2 bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-700 hover:to-purple-700">
                <Play className="w-4 h-4" />
                Start Upload ({counts.pending})
              </Button>
            )}

            {isUploading && (
              <Button onClick={onCancelUpload} variant="destructive" className="gap-2">
                <Pause className="w-4 h-4" />
                Cancel
              </Button>
            )}

            {!isUploading && hasFailed && (
              <Button onClick={onRetryFailed} variant="outline" className="gap-2">
                <RefreshCw className="w-4 h-4" />
                Retry Failed ({counts.failed})
              </Button>
            )}
          </div>

          {!isUploading && hasFiles && (
            <Button onClick={onClearFiles} variant="ghost" size="sm" className="gap-2 text-gray-500">
              <Trash2 className="w-4 h-4" />
              Clear All
            </Button>
          )}
        </div>

        {/* File List - Using the same component as below drag and drop */}
        <div className="flex-1 overflow-y-auto px-6 pb-6">
          <UploadProgressList
            files={files}
            onRemove={onRemove}
            showPreviews={true}
            maxHeight="100%"
          />
        </div>

        {/* Summary */}
        {counts.completed > 0 && !isUploading && (
          <div className="px-6 pb-6">
            <div className="p-4 bg-gradient-to-r from-green-50 to-emerald-50 rounded-xl border border-green-200">
              <div className="flex items-center gap-2">
                <CheckCircle className="w-5 h-5 text-green-600" />
                <span className="font-medium text-green-800">
                  {counts.completed} images uploaded successfully!
                </span>
              </div>
              {counts.failed > 0 && (
                <div className="flex items-center gap-2 mt-2">
                  <XCircle className="w-5 h-5 text-red-500" />
                  <span className="text-sm text-red-700">
                    {counts.failed} images failed to upload
                  </span>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Footer */}
        <div className="p-6 border-t border-gray-200 flex items-center justify-end">
          <Button variant="outline" onClick={onClose}>
            {isUploading ? "Continue in Background" : "Close"}
          </Button>
        </div>
      </div>
    </div>
  );
}

