import { useState } from "react";
import {
  Upload,
  Play,
  Pause,
  Trash2,
  RefreshCw,
  CheckCircle,
  XCircle,
  BarChart3,
  Zap,
} from "lucide-react";
import { Button } from "@/lib/ui/button";
import { UploadDropzone } from "./components/UploadDropzone";
import { UploadProgressList } from "./components/UploadProgressList";
import { useUpload, useQueueStats } from "./hooks/useUpload";
import { cn } from "@/lib/utils";

export default function UploadPage() {
  const {
    files,
    isUploading,
    overallProgress,
    counts,
    addFiles,
    removeFile,
    clearFiles,
    startUpload,
    cancelUpload,
    retryFailed,
  } = useUpload({
    onComplete: (results) => {
      console.log("Upload complete:", results);
    },
  });

  const [showStats, setShowStats] = useState(false);
  // Only fetch queue stats when stats panel is visible and uploading
  const { data: queueStats } = useQueueStats(showStats && isUploading);

  const hasFiles = files.length > 0;
  const hasPending = counts.pending > 0;
  const hasFailed = counts.failed > 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Upload Photos</h1>
          <p className="text-sm text-gray-500 mt-1">
            Upload up to 1000 images at once with automatic optimization
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={() => setShowStats(!showStats)}
          className="gap-2"
        >
          <BarChart3 className="w-4 h-4" />
          {showStats ? "Hide Stats" : "Show Stats"}
        </Button>
      </div>

      {/* Queue Stats */}
      {showStats && queueStats && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <StatCard
            label="Processing"
            value={queueStats.processing}
            icon={<Zap className="w-4 h-4" />}
            color="blue"
          />
          <StatCard
            label="Queued"
            value={queueStats.queued}
            icon={<Upload className="w-4 h-4" />}
            color="yellow"
          />
          <StatCard
            label="Completed"
            value={queueStats.totalProcessed}
            icon={<CheckCircle className="w-4 h-4" />}
            color="green"
          />
          <StatCard
            label="Throughput"
            value={`${queueStats.throughput.toFixed(1)}/s`}
            icon={<BarChart3 className="w-4 h-4" />}
            color="purple"
          />
        </div>
      )}

      {/* Upload Area */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        {/* Dropzone */}
        <UploadDropzone
          onFilesSelected={addFiles}
          disabled={isUploading}
          maxFiles={1000}
          className="min-h-[250px]"
        />
      </div>

    </div>
  );
}

// Stat Card Component
function StatCard({
  label,
  value,
  icon,
  color,
}: {
  label: string;
  value: number | string;
  icon: React.ReactNode;
  color: "blue" | "green" | "yellow" | "purple";
}) {
  const colors = {
    blue: "bg-blue-50 text-blue-600 border-blue-200",
    green: "bg-green-50 text-green-600 border-green-200",
    yellow: "bg-yellow-50 text-yellow-600 border-yellow-200",
    purple: "bg-purple-50 text-purple-600 border-purple-200",
  };

  return (
    <div className={cn("p-4 rounded-lg border", colors[color])}>
      <div className="flex items-center gap-2 mb-1">
        {icon}
        <span className="text-xs font-medium uppercase">{label}</span>
      </div>
      <div className="text-2xl font-bold">{value}</div>
    </div>
  );
}

