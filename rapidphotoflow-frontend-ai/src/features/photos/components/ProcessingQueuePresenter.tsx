import { AlertCircle, RefreshCw, CheckCircle2, Clock, Loader2, HelpCircle, FileImage } from "lucide-react";
import { Button } from "@/lib/ui/button";
import { Progress } from "@/lib/ui/progress";
import { cn } from "@/lib/utils";
import type { ProcessingQueuePresenterProps } from "../model/component/photo-component.types";

export function ProcessingQueuePresenter({
  items,
  summary,
  isLoading,
  error,
  onRefresh,
  onRetry,
}: ProcessingQueuePresenterProps) {
  return (
    <div className="max-w-xl mx-auto">
      <div className="bg-white rounded-lg border border-gray-200 shadow-sm">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900">Processing Queue</h2>
          <button onClick={onRefresh} className="text-gray-400 hover:text-gray-600">
            <RefreshCw className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6">
          {/* Stats */}
          <div className="flex items-center gap-6 text-sm mb-6 pb-4 border-b border-gray-100">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-gray-400" />
              <span className="text-gray-600">{summary.queued} queued</span>
            </div>
            <div className="flex items-center gap-2">
              <Loader2 className="w-4 h-4 text-blue-500" />
              <span className="text-blue-600">{summary.processing} processing</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-green-500" />
              <span className="text-green-600">{summary.completed} done</span>
            </div>
          </div>

          {isLoading ? (
            <div className="text-center py-8">
              <Loader2 className="w-8 h-8 animate-spin text-blue-600 mx-auto mb-3" />
              <p className="text-gray-500 text-sm">Loading queue...</p>
            </div>
          ) : error ? (
            <div className="text-center py-8">
              <AlertCircle className="w-10 h-10 text-red-400 mx-auto mb-3" />
              <p className="text-gray-900 font-medium">Failed to load</p>
              <Button onClick={onRefresh} variant="outline" size="sm" className="mt-3">
                Try again
              </Button>
            </div>
          ) : items.length === 0 ? (
            <div className="text-center py-8">
              <CheckCircle2 className="w-10 h-10 text-green-400 mx-auto mb-3" />
              <p className="text-gray-900 font-medium">All done!</p>
              <p className="text-gray-500 text-sm mt-1">No photos in queue</p>
            </div>
          ) : (
            <div className="space-y-3">
              {items.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg"
                >
                  {/* File icon */}
                  <div className={cn(
                    "w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0",
                    item.status === "completed" ? "bg-green-100" :
                    item.status === "failed" ? "bg-red-100" :
                    "bg-blue-100"
                  )}>
                    <FileImage className={cn(
                      "w-5 h-5",
                      item.status === "completed" ? "text-green-600" :
                      item.status === "failed" ? "text-red-600" :
                      "text-blue-600"
                    )} />
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1">
                      <p className="text-sm font-medium text-gray-900 truncate">
                        {item.filename}
                      </p>
                      {item.status === "failed" && (
                        <button
                          onClick={() => onRetry(item.photoId)}
                          className="text-gray-400 hover:text-gray-600 ml-2"
                        >
                          <RefreshCw className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                    
                    {item.status === "processing" && (
                      <div className="flex items-center gap-3">
                        <Progress value={item.progress || 0} className="h-2 flex-1" />
                        <span className="text-xs text-gray-500 w-8">{item.progress || 0}%</span>
                      </div>
                    )}
                    
                    {item.status === "queued" && (
                      <p className="text-xs text-gray-500">Waiting in queue...</p>
                    )}
                    
                    {item.status === "completed" && (
                      <p className="text-xs text-green-600">Processing complete</p>
                    )}
                    
                    {item.status === "failed" && (
                      <p className="text-xs text-red-600">{item.errorMessage || "Failed"}</p>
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
            <Button variant="outline" onClick={() => window.history.back()}>
              Back
            </Button>
            <Button onClick={() => window.location.href = "/review"}>
              Review Photos
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

