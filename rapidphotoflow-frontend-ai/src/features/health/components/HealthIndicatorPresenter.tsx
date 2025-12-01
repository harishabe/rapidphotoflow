import { Activity, Server, Clock, HardDrive, ChevronDown, ChevronUp, Wifi, WifiOff } from "lucide-react";
import { cn } from "@/lib/utils";
import { formatUptime, formatBytes } from "../hooks/useHealth";
import type { HealthIndicatorPresenterProps } from "../model/component/health-component.types";

export function HealthIndicatorPresenter({
  health,
  isLoading,
  isError,
  error,
  expanded,
  showDetails = false,
  className,
  onToggleExpanded,
}: HealthIndicatorPresenterProps) {
  const isOnline = !isError && health?.status === "ok";

  return (
    <div className={cn("relative", className)}>
      {/* Status Indicator */}
      <button
        onClick={onToggleExpanded}
        className={cn(
          "flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium transition-all",
          "hover:bg-gray-100",
          isLoading && "opacity-50"
        )}
      >
        {isLoading ? (
          <div className="w-2 h-2 rounded-full bg-yellow-400 animate-pulse" />
        ) : isOnline ? (
          <div className="w-2 h-2 rounded-full bg-green-500" />
        ) : (
          <div className="w-2 h-2 rounded-full bg-red-500" />
        )}
        
        <span className={cn(
          "hidden sm:inline",
          isOnline ? "text-green-700" : "text-red-700"
        )}>
          {isLoading ? "Checking..." : isOnline ? "Online" : "Offline"}
        </span>

        {showDetails && (
          expanded ? (
            <ChevronUp className="w-3 h-3 text-gray-400" />
          ) : (
            <ChevronDown className="w-3 h-3 text-gray-400" />
          )
        )}
      </button>

      {/* Expanded Details */}
      {showDetails && expanded && (
        <div className="absolute right-0 top-full mt-2 w-72 bg-white rounded-lg shadow-lg border border-gray-200 p-4 z-50">
          <div className="flex items-center gap-2 mb-3 pb-3 border-b border-gray-100">
            <Server className="w-4 h-4 text-gray-500" />
            <span className="font-medium text-gray-900">Server Status</span>
          </div>

          {isError ? (
            <div className="flex items-center gap-3 p-3 bg-red-50 rounded-lg">
              <WifiOff className="w-5 h-5 text-red-500" />
              <div>
                <p className="text-sm font-medium text-red-800">Connection Failed</p>
                <p className="text-xs text-red-600 mt-0.5">
                  {error?.message || "Unable to reach server"}
                </p>
              </div>
            </div>
          ) : health ? (
            <div className="space-y-3">
              {/* Status */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <Wifi className="w-4 h-4" />
                  <span>Status</span>
                </div>
                <span className={cn(
                  "text-sm font-medium px-2 py-0.5 rounded",
                  health.status === "ok" 
                    ? "bg-green-100 text-green-700" 
                    : "bg-red-100 text-red-700"
                )}>
                  {health.status.toUpperCase()}
                </span>
              </div>

              {/* Uptime */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <Clock className="w-4 h-4" />
                  <span>Uptime</span>
                </div>
                <span className="text-sm font-medium text-gray-900">
                  {formatUptime(health.uptime)}
                </span>
              </div>

              {/* Memory */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <HardDrive className="w-4 h-4" />
                  <span>Memory</span>
                </div>
                <span className="text-sm font-medium text-gray-900">
                  {formatBytes(health.memory.heapUsed)} / {formatBytes(health.memory.heapTotal)}
                </span>
              </div>

              {/* Memory Bar */}
              <div className="mt-2">
                <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
                  <div
                    className={cn(
                      "h-full rounded-full transition-all",
                      (health.memory.heapUsed / health.memory.heapTotal) > 0.8
                        ? "bg-red-500"
                        : (health.memory.heapUsed / health.memory.heapTotal) > 0.6
                        ? "bg-yellow-500"
                        : "bg-green-500"
                    )}
                    style={{
                      width: `${(health.memory.heapUsed / health.memory.heapTotal) * 100}%`,
                    }}
                  />
                </div>
              </div>

              {/* Last Check */}
              <div className="pt-2 mt-2 border-t border-gray-100">
                <p className="text-xs text-gray-400">
                  Last checked: {new Date(health.timestamp).toLocaleTimeString()}
                </p>
              </div>
            </div>
          ) : (
            <div className="flex items-center justify-center py-4">
              <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600" />
            </div>
          )}
        </div>
      )}
    </div>
  );
}

