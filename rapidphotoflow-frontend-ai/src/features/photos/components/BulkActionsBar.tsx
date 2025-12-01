import { Check, XCircle, Trash2, RefreshCw, X, Download } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/lib/ui/button";
import type { BulkActionsBarProps } from "../model/component/photo-component.types";

export function BulkActionsBar({
  selectedCount: number;
  onApprove?: () => void;
  onReject?: () => void;
  onDelete?: () => void;
  onReprocess?: () => void;
  onDownload?: () => void;
  onClearSelection: () => void;
  isProcessing?: boolean;
}

export function BulkActionsBar({
  selectedCount,
  onApprove,
  onReject,
  onDelete,
  onReprocess,
  onDownload,
  onClearSelection,
  isProcessing = false,
}: BulkActionsBarProps) {
  if (selectedCount === 0) return null;

  return (
    <div
      className={cn(
        "fixed bottom-6 left-1/2 -translate-x-1/2 z-50",
        "flex items-center gap-3 px-4 py-3 rounded-2xl",
        "bg-gray-900 text-white shadow-2xl shadow-black/20",
        "animate-in slide-in-from-bottom-4 duration-300"
      )}
    >
      <div className="flex items-center gap-2 pr-3 border-r border-white/20">
        <div className="w-8 h-8 rounded-lg bg-arbor-green flex items-center justify-center text-sm font-bold">
          {selectedCount}
        </div>
        <span className="text-sm text-gray-300">selected</span>
      </div>

      <div className="flex items-center gap-2">
        {onApprove && (
          <Button
            size="sm"
            onClick={onApprove}
            disabled={isProcessing}
            className="bg-emerald-600 hover:bg-emerald-700 text-white h-9"
          >
            <Check className="w-4 h-4 mr-1.5" />
            Approve
          </Button>
        )}

        {onReject && (
          <Button
            size="sm"
            variant="ghost"
            onClick={onReject}
            disabled={isProcessing}
            className="text-amber-400 hover:text-amber-300 hover:bg-amber-400/10 h-9"
          >
            <XCircle className="w-4 h-4 mr-1.5" />
            Reject
          </Button>
        )}

        {onDownload && (
          <Button
            size="sm"
            variant="ghost"
            onClick={onDownload}
            disabled={isProcessing}
            className="text-gray-300 hover:text-white hover:bg-white/10 h-9"
          >
            <Download className="w-4 h-4 mr-1.5" />
            Download
          </Button>
        )}

        {onReprocess && (
          <Button
            size="sm"
            variant="ghost"
            onClick={onReprocess}
            disabled={isProcessing}
            className="text-gray-300 hover:text-white hover:bg-white/10 h-9"
          >
            <RefreshCw className="w-4 h-4 mr-1.5" />
            Reprocess
          </Button>
        )}

        {onDelete && (
          <Button
            size="sm"
            variant="ghost"
            onClick={onDelete}
            disabled={isProcessing}
            className="text-red-400 hover:text-red-300 hover:bg-red-400/10 h-9"
          >
            <Trash2 className="w-4 h-4 mr-1.5" />
            Delete
          </Button>
        )}
      </div>

      <button
        onClick={onClearSelection}
        className="p-2 rounded-lg hover:bg-white/10 text-gray-400 hover:text-white transition-colors ml-1"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
}

