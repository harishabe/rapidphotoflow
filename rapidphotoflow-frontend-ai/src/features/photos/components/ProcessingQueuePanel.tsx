import {
  Loader2,
  CheckCircle2,
  AlertCircle,
  Clock,
  RefreshCw,
  ChevronDown,
  ChevronUp,
  Sparkles,
  Cpu,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/lib/ui/button";
import { Progress } from "@/lib/ui/progress";
import { Badge } from "@/lib/ui/badge";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/lib/ui/collapsible";
import { useState } from "react";
import type { ProcessingQueuePanelProps } from "../model/component/photo-component.types";
import type { ProcessingQueueItem, ProcessingQueueResponse } from "../model/api/photo-api.model";

export function ProcessingQueuePanel({
  data?: ProcessingQueueResponse;
  isLoading?: boolean;
  onRetry?: (photoId: string) => void;
}

export function ProcessingQueuePanel({
  data,
  isLoading,
  onRetry,
}: ProcessingQueuePanelProps) {
  const [expandedItems, setExpandedItems] = useState<Set<string>>(new Set());

  const toggleItem = (id: string) => {
    const newExpanded = new Set(expandedItems);
    if (newExpanded.has(id)) {
      newExpanded.delete(id);
    } else {
      newExpanded.add(id);
    }
    setExpandedItems(newExpanded);
  };

  const getStatusIcon = (status: ProcessingQueueItem["status"]) => {
    switch (status) {
      case "processing":
        return <Loader2 className="w-5 h-5 animate-spin text-arbor-blue" />;
      case "completed":
        return <CheckCircle2 className="w-5 h-5 text-emerald-500" />;
      case "failed":
        return <AlertCircle className="w-5 h-5 text-red-500" />;
      default:
        return <Clock className="w-5 h-5 text-gray-400" />;
    }
  };

  const getStatusColor = (status: ProcessingQueueItem["status"]) => {
    switch (status) {
      case "processing":
        return "bg-blue-50 text-blue-700 border-blue-200";
      case "completed":
        return "bg-emerald-50 text-emerald-700 border-emerald-200";
      case "failed":
        return "bg-red-50 text-red-700 border-red-200";
      default:
        return "bg-gray-50 text-gray-700 border-gray-200";
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="w-8 h-8 animate-spin text-arbor-green" />
          <p className="text-gray-500">Loading processing queue...</p>
        </div>
      </div>
    );
  }

  const items = data?.items || [];
  const summary = data?.summary || { queued: 0, processing: 0, completed: 0, failed: 0 };

  return (
    <div className="space-y-6">
      {/* Summary Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <SummaryCard
          label="In Queue"
          value={summary.queued}
          icon={<Clock className="w-5 h-5" />}
          color="text-gray-600"
          bgColor="bg-gray-100"
        />
        <SummaryCard
          label="Processing"
          value={summary.processing}
          icon={<Cpu className="w-5 h-5" />}
          color="text-blue-600"
          bgColor="bg-blue-100"
          pulse={summary.processing > 0}
        />
        <SummaryCard
          label="Completed"
          value={summary.completed}
          icon={<CheckCircle2 className="w-5 h-5" />}
          color="text-emerald-600"
          bgColor="bg-emerald-100"
        />
        <SummaryCard
          label="Failed"
          value={summary.failed}
          icon={<AlertCircle className="w-5 h-5" />}
          color="text-red-600"
          bgColor="bg-red-100"
        />
      </div>

      {/* Queue Items */}
      {items.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <div className="w-20 h-20 rounded-full bg-gradient-to-br from-emerald-50 to-teal-50 flex items-center justify-center mb-6">
            <Sparkles className="w-10 h-10 text-emerald-500" />
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            All caught up!
          </h3>
          <p className="text-gray-500 max-w-sm">
            No photos are currently being processed. Upload some photos to get started.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {items.map((item) => (
            <Collapsible
              key={item.id}
              open={expandedItems.has(item.id)}
              onOpenChange={() => toggleItem(item.id)}
            >
              <div
                className={cn(
                  "border rounded-xl overflow-hidden transition-all",
                  item.status === "processing"
                    ? "border-blue-200 bg-blue-50/30"
                    : item.status === "failed"
                      ? "border-red-200 bg-red-50/30"
                      : "border-gray-200 bg-white"
                )}
              >
                <CollapsibleTrigger asChild>
                  <div className="flex items-center gap-4 p-4 cursor-pointer hover:bg-gray-50/50 transition-colors">
                    {/* Thumbnail */}
                    <div className="w-14 h-14 rounded-lg overflow-hidden bg-gray-100 flex-shrink-0">
                      {item.thumbnailUrl ? (
                        <img
                          src={item.thumbnailUrl}
                          alt={item.filename}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <Cpu className="w-6 h-6 text-gray-300" />
                        </div>
                      )}
                    </div>

                    {/* Info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <h4 className="font-medium text-gray-900 truncate">
                          {item.filename}
                        </h4>
                        <Badge
                          variant="outline"
                          className={cn("text-xs", getStatusColor(item.status))}
                        >
                          {item.status.charAt(0).toUpperCase() + item.status.slice(1)}
                        </Badge>
                      </div>

                      {item.status === "processing" && (
                        <div className="space-y-1">
                          <div className="flex items-center justify-between text-xs text-gray-500">
                            <span>{item.currentStep}</span>
                            <span>{item.progress}%</span>
                          </div>
                          <Progress value={item.progress} className="h-1.5" />
                        </div>
                      )}

                      {item.status === "failed" && item.errorMessage && (
                        <p className="text-sm text-red-600 truncate">
                          {item.errorMessage}
                        </p>
                      )}

                      {item.status === "completed" && item.completedAt && (
                        <p className="text-sm text-gray-500">
                          Completed {new Date(item.completedAt).toLocaleTimeString()}
                        </p>
                      )}
                    </div>

                    {/* Status Icon & Actions */}
                    <div className="flex items-center gap-2">
                      {getStatusIcon(item.status)}
                      
                      {item.status === "failed" && onRetry && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={(e) => {
                            e.stopPropagation();
                            onRetry(item.photoId);
                          }}
                          className="text-gray-500 hover:text-gray-700"
                        >
                          <RefreshCw className="w-4 h-4" />
                        </Button>
                      )}

                      {expandedItems.has(item.id) ? (
                        <ChevronUp className="w-5 h-5 text-gray-400" />
                      ) : (
                        <ChevronDown className="w-5 h-5 text-gray-400" />
                      )}
                    </div>
                  </div>
                </CollapsibleTrigger>

                <CollapsibleContent>
                  <div className="px-4 pb-4 pt-0">
                    <div className="border-t pt-4">
                      <h5 className="text-sm font-medium text-gray-700 mb-3">
                        Processing Steps
                      </h5>
                      <div className="space-y-2">
                        {item.steps.map((step, index) => (
                          <div
                            key={index}
                            className="flex items-center gap-3 p-2 rounded-lg bg-gray-50"
                          >
                            {step.status === "completed" ? (
                              <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                            ) : step.status === "in_progress" ? (
                              <Loader2 className="w-4 h-4 animate-spin text-blue-500" />
                            ) : step.status === "failed" ? (
                              <AlertCircle className="w-4 h-4 text-red-500" />
                            ) : (
                              <div className="w-4 h-4 rounded-full border-2 border-gray-300" />
                            )}
                            <span
                              className={cn(
                                "text-sm flex-1",
                                step.status === "completed"
                                  ? "text-gray-600"
                                  : step.status === "in_progress"
                                    ? "text-blue-700 font-medium"
                                    : "text-gray-400"
                              )}
                            >
                              {step.name}
                            </span>
                            {step.status === "in_progress" && (
                              <span className="text-xs text-blue-600">
                                {step.progress}%
                              </span>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </CollapsibleContent>
              </div>
            </Collapsible>
          ))}
        </div>
      )}
    </div>
  );
}

interface SummaryCardProps {
  label: string;
  value: number;
  icon: React.ReactNode;
  color: string;
  bgColor: string;
  pulse?: boolean;
}

function SummaryCard({ label, value, icon, color, bgColor, pulse }: SummaryCardProps) {
  return (
    <div className="flex items-center gap-3 p-4 rounded-xl border border-gray-100 bg-white">
      <div
        className={cn(
          "w-10 h-10 rounded-lg flex items-center justify-center",
          bgColor,
          color,
          pulse && "animate-pulse"
        )}
      >
        {icon}
      </div>
      <div>
        <p className="text-2xl font-bold text-gray-900">{value}</p>
        <p className="text-sm text-gray-500">{label}</p>
      </div>
    </div>
  );
}

