import { memo } from "react";
import {
  CheckCircle,
  XCircle,
  Loader2,
  Clock,
  X,
  Image,
  FileImage,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { UploadFile } from "../model/upload.types";
import type { FileStatus } from "../enum/FileStatus";
import type { UploadProgressListProps } from "../model/component/upload-component.types";

const StatusIcon = memo(({ status }: { status: FileStatus }) => {
  switch (status) {
    case "pending":
      return <Clock className="w-4 h-4 text-gray-400" />;
    case "uploading":
    case "processing":
      return <Loader2 className="w-4 h-4 text-blue-500 animate-spin" />;
    case "completed":
      return <CheckCircle className="w-4 h-4 text-green-500" />;
    case "failed":
      return <XCircle className="w-4 h-4 text-red-500" />;
    default:
      return null;
  }
});
StatusIcon.displayName = "StatusIcon";

const ProgressBar = memo(({ progress, status }: { progress: number; status: FileStatus }) => {
  if (status === "completed") {
    return (
      <div className="w-full h-1 bg-green-500 rounded-full" />
    );
  }

  if (status === "failed") {
    return (
      <div className="w-full h-1 bg-red-500 rounded-full" />
    );
  }

  return (
    <div className="w-full h-1 bg-gray-200 rounded-full overflow-hidden">
      <div
        className={cn(
          "h-full transition-all duration-300 rounded-full",
          status === "uploading" || status === "processing"
            ? "bg-blue-500"
            : "bg-gray-300"
        )}
        style={{ width: `${progress}%` }}
      />
    </div>
  );
});
ProgressBar.displayName = "ProgressBar";

const FileItem = memo(({
  file,
  onRemove,
  showPreview,
}: {
  file: UploadFile;
  onRemove: (id: string) => void;
  showPreview: boolean;
}) => {
  const formatSize = (bytes: number) => {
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
  };

  return (
    <div
      className={cn(
        "flex items-center gap-3 p-3 rounded-lg border transition-colors",
        file.status === "completed" && "bg-green-50 border-green-200",
        file.status === "failed" && "bg-red-50 border-red-200",
        file.status === "uploading" && "bg-blue-50 border-blue-200",
        file.status === "pending" && "bg-gray-50 border-gray-200"
      )}
    >
      {/* Preview or Icon */}
      {showPreview && file.preview ? (
        <div className="w-12 h-12 rounded-lg overflow-hidden bg-gray-100 flex-shrink-0">
          <img
            src={file.preview}
            alt={file.file.name}
            className="w-full h-full object-cover"
          />
        </div>
      ) : (
        <div className="w-12 h-12 rounded-lg bg-gray-100 flex items-center justify-center flex-shrink-0">
          <FileImage className="w-6 h-6 text-gray-400" />
        </div>
      )}

      {/* File Info */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <StatusIcon status={file.status} />
          <span className="text-sm font-medium text-gray-900 truncate">
            {file.file.name}
          </span>
        </div>
        
        <div className="flex items-center gap-2 mt-1">
          <span className="text-xs text-gray-500">
            {formatSize(file.file.size)}
          </span>
          {file.status === "uploading" && (
            <span className="text-xs text-blue-600 font-medium">
              {file.progress}%
            </span>
          )}
          {file.status === "completed" && file.result && (
            <span className="text-xs text-green-600">
              {file.result.processingTime}ms
            </span>
          )}
          {file.status === "failed" && file.error && (
            <span className="text-xs text-red-600 truncate" title={file.error}>
              {file.error}
            </span>
          )}
        </div>

        {/* Progress Bar */}
        <div className="mt-2">
          <ProgressBar progress={file.progress} status={file.status} />
        </div>
      </div>

      {/* Remove Button */}
      {(file.status === "pending" || file.status === "failed") && (
        <button
          onClick={() => onRemove(file.id)}
          className="p-1 rounded-full hover:bg-gray-200 transition-colors"
          title="Remove"
        >
          <X className="w-4 h-4 text-gray-400" />
        </button>
      )}

      {/* Thumbnail from result */}
      {file.status === "completed" && file.result?.thumbnail && (
        <a
          href={file.result.original?.url}
          target="_blank"
          rel="noopener noreferrer"
          className="p-1 rounded-lg hover:bg-green-100 transition-colors"
          title="View image"
        >
          <Image className="w-4 h-4 text-green-600" />
        </a>
      )}
    </div>
  );
});
FileItem.displayName = "FileItem";

export function UploadProgressList({
  files,
  onRemove,
  showPreviews = true,
  maxHeight = "400px",
}: UploadProgressListProps) {
  if (files.length === 0) {
    return null;
  }

  // Group files by status
  const uploading = files.filter((f) => f.status === "uploading");
  const pending = files.filter((f) => f.status === "pending");
  const completed = files.filter((f) => f.status === "completed");
  const failed = files.filter((f) => f.status === "failed");

  return (
    <div className="space-y-4">
      {/* Summary */}
      <div className="flex items-center gap-4 text-sm">
        <span className="text-gray-600">
          Total: <strong>{files.length}</strong>
        </span>
        {uploading.length > 0 && (
          <span className="text-blue-600">
            Uploading: <strong>{uploading.length}</strong>
          </span>
        )}
        {pending.length > 0 && (
          <span className="text-gray-500">
            Pending: <strong>{pending.length}</strong>
          </span>
        )}
        {completed.length > 0 && (
          <span className="text-green-600">
            Completed: <strong>{completed.length}</strong>
          </span>
        )}
        {failed.length > 0 && (
          <span className="text-red-600">
            Failed: <strong>{failed.length}</strong>
          </span>
        )}
      </div>

      {/* File List */}
      <div
        className="space-y-2 overflow-y-auto pr-2"
        style={{ maxHeight }}
      >
        {/* Uploading first */}
        {uploading.map((file) => (
          <FileItem
            key={file.id}
            file={file}
            onRemove={onRemove}
            showPreview={showPreviews}
          />
        ))}
        
        {/* Then pending */}
        {pending.map((file) => (
          <FileItem
            key={file.id}
            file={file}
            onRemove={onRemove}
            showPreview={showPreviews}
          />
        ))}
        
        {/* Then completed */}
        {completed.map((file) => (
          <FileItem
            key={file.id}
            file={file}
            onRemove={onRemove}
            showPreview={showPreviews}
          />
        ))}
        
        {/* Finally failed */}
        {failed.map((file) => (
          <FileItem
            key={file.id}
            file={file}
            onRemove={onRemove}
            showPreview={showPreviews}
          />
        ))}
      </div>
    </div>
  );
}

