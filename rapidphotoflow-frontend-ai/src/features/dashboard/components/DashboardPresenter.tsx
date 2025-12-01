import { Link } from "react-router-dom";
import {
  Upload,
  Images,
  Brain,
  TrendingUp,
  Camera,
  Zap,
  Cloud,
  BarChart3,
  Loader2
} from "lucide-react";
import type { DashboardPresenterProps } from "../model/component/dashboard-component.types";
import { CategoryAnalyticsChart } from "./CategoryAnalyticsChart";

/**
 * Format bytes to human readable format (B, KB, MB, GB, TB)
 */
function formatBytes(bytes: number): string {
  // Handle edge cases
  if (!bytes || bytes === 0 || isNaN(bytes) || !isFinite(bytes)) {
    return "0 B";
  }

  // Ensure bytes is a valid number (handle string conversion)
  const numBytes = Number(bytes);
  if (!isFinite(numBytes) || numBytes < 0) {
    return "0 B";
  }

  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];

  // Handle very small numbers
  if (numBytes < k) {
    return `${Math.round(numBytes)} ${sizes[0]}`;
  }

  // Calculate the appropriate unit index
  const i = Math.floor(Math.log(numBytes) / Math.log(k));

  // Clamp to valid index range
  const unitIndex = Math.min(i, sizes.length - 1);
  const value = numBytes / Math.pow(k, unitIndex);

  // Format based on size
  if (unitIndex === 0) {
    // Bytes - no decimal places
    return `${Math.round(value)} ${sizes[unitIndex]}`;
  } else if (unitIndex === 1) {
    // KB - 1 decimal place
    return `${value.toFixed(1)} ${sizes[unitIndex]}`;
  } else if (unitIndex === 2) {
    // MB - 2 decimal places
    return `${value.toFixed(2)} ${sizes[unitIndex]}`;
  } else {
    // GB, TB - 2 decimal places
    return `${value.toFixed(2)} ${sizes[unitIndex]}`;
  }
}

export function DashboardPresenter({
  userFirstName,
  stats,
  isLoading,
  recentActivity,
  isLoadingActivity,
  clipStats,
  isLoadingClipStats,
}: DashboardPresenterProps) {
  const quickActions = [
    {
      icon: Upload,
      title: "Upload Photos",
      description: "Upload and organize your photos",
      path: "/upload",
      color: "from-violet-500 to-purple-600"
    },
    {
      icon: Images,
      title: "View Gallery",
      description: "Browse your photo collection",
      path: "/gallery",
      color: "from-blue-500 to-cyan-600"
    },
    {
      icon: Brain,
      title: "AI Classification",
      description: "Classify photos with AI",
      path: "/classify",
      color: "from-green-500 to-emerald-600"
    }
  ];

  const dashboardStats = [
    {
      label: "Total Photos",
      value: stats?.total?.toString() || "0",
      icon: Camera,
      color: "text-violet-600"
    },
    {
      label: "Processed",
      value: stats?.processed?.toString() || "0",
      icon: Zap,
      color: "text-blue-600"
    },
    {
      label: "Storage Used",
      value: stats ? formatBytes(stats.storageUsed) : "0 MB",
      icon: Cloud,
      color: "text-green-600"
    },
    {
      label: "This Month",
      value: stats?.thisMonth?.toString() || "0",
      icon: TrendingUp,
      color: "text-orange-600"
    }
  ];

  return (
    <div className="space-y-8">
      {/* Welcome Section */}
      <div className="bg-gradient-to-r from-violet-600 to-purple-600 rounded-2xl p-8 text-white">
        <h1 className="text-3xl font-bold mb-2">
          Welcome back{userFirstName ? `, ${userFirstName}` : ""}!
        </h1>
        <p className="text-violet-100 text-lg">
          Manage and organize your photos with AI-powered tools
        </p>
      </div>

      {/* Quick Actions */}
      <div>
        <h2 className="text-2xl font-bold text-gray-900 mb-6">Quick Actions</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {quickActions.map((action, index) => {
            const Icon = action.icon;
            return (
              <Link
                key={index}
                to={action.path}
                className="group relative bg-white rounded-xl p-6 border border-gray-200 hover:shadow-lg transition-all duration-300 hover:border-violet-300"
              >
                <div className={`inline-flex p-3 rounded-xl bg-gradient-to-br ${action.color} mb-4`}>
                  <Icon className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2 group-hover:text-violet-600 transition-colors">
                  {action.title}
                </h3>
                <p className="text-gray-600">
                  {action.description}
                </p>
                <div className="mt-4 text-violet-600 font-medium text-sm group-hover:translate-x-1 transition-transform inline-flex items-center gap-1">
                  Get started
                  <span className="text-lg">→</span>
                </div>
              </Link>
            );
          })}
        </div>
      </div>

      {/* Stats */}
      <div data-tour="dashboard-overview">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">Overview</h2>
        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="w-8 h-8 text-violet-600 animate-spin" />
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {dashboardStats.map((stat, index) => {
              const Icon = stat.icon;
              return (
                <div
                  key={index}
                  className="bg-white rounded-xl p-6 border border-gray-200 hover:shadow-md transition-shadow"
                >
                  <div className="flex items-center justify-between mb-4">
                    <div className={`p-2 rounded-lg bg-gray-50`}>
                      <Icon className={`w-5 h-5 ${stat.color}`} />
                    </div>
                  </div>
                  <div className="text-3xl font-bold text-gray-900 mb-1">
                    {stat.value}
                  </div>
                  <div className="text-sm text-gray-600">
                    {stat.label}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Category Analytics Chart */}
      <CategoryAnalyticsChart
        byCategory={clipStats?.byCategory}
        isLoading={isLoadingClipStats}
      />

      {/* Recent Activity */}
      <div className="bg-white rounded-xl p-6 border border-gray-200">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-gray-900">Recent Activity</h2>
          <BarChart3 className="w-6 h-6 text-gray-400" />
        </div>
        {isLoadingActivity ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="w-8 h-8 text-violet-600 animate-spin" />
          </div>
        ) : recentActivity && Array.isArray(recentActivity) && recentActivity.length > 0 ? (
          <div className="space-y-4">
            {recentActivity.filter((activity: any) => {
              // Filter out empty objects and ensure we have required fields
              return activity && 
                     activity.id && 
                     (activity.originalName || activity.filename) &&
                     typeof activity.id === 'string' &&
                     activity.id.trim() !== '';
            }).map((activity: any) => {
              // Use filename as fallback if originalName is missing
              const displayName = activity.originalName || activity.filename || 'Unknown';
              const statusColors = {
                pending: "bg-yellow-100 text-yellow-800",
                processing: "bg-blue-100 text-blue-800",
                completed: "bg-green-100 text-green-800",
                failed: "bg-red-100 text-red-800",
              };

              const statusLabels = {
                pending: "Pending",
                processing: "Processing",
                completed: "Completed",
                failed: "Failed",
              };

              const timeAgo = (date: string) => {
                const now = new Date();
                const then = new Date(date);
                const diffInSeconds = Math.floor((now.getTime() - then.getTime()) / 1000);

                if (diffInSeconds < 60) return "Just now";
                if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m ago`;
                if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h ago`;
                return `${Math.floor(diffInSeconds / 86400)}d ago`;
              };

              const formatUploadTime = (ms: number) => {
                if (ms < 1000) return `${ms}ms`;
                if (ms < 60000) return `${(ms / 1000).toFixed(1)}s`;
                return `${(ms / 60000).toFixed(1)}m`;
              };

              return (
                <div
                  key={activity.id}
                  className="flex items-center gap-4 p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  {activity.thumbnailUrl ? (
                    <img
                      src={activity.thumbnailUrl}
                      alt={displayName}
                      className="w-16 h-16 object-cover rounded-lg"
                      onError={(e) => {
                        const target = e.target as HTMLImageElement;
                        target.style.display = 'none';
                        target.nextElementSibling?.classList.remove('hidden');
                      }}
                    />
                  ) : null}
                  {!activity.thumbnailUrl && (
                    <div className="w-16 h-16 bg-gray-200 rounded-lg flex items-center justify-center">
                      <Camera className="w-8 h-8 text-gray-400" />
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-gray-900 truncate">
                      {displayName}
                    </p>
                    <div className="flex items-center gap-3 mt-1 flex-wrap">
                      <span
                        className={`px-2 py-1 text-xs font-medium rounded-full ${statusColors[activity.status]
                          }`}
                      >
                        {statusLabels[activity.status]}
                      </span>

                      <span className="text-xs text-gray-500" title={`Uploaded ${timeAgo(activity.createdAt)}`}>
                        {timeAgo(activity.createdAt)}
                      </span>
                      {activity.uploadTimeMs > 0 && (
                        <span className="text-xs text-violet-600 font-medium" title="Upload time">
                          ⏱️ {formatUploadTime(activity.uploadTimeMs)}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-gray-600">
                      {formatBytes(activity.size)}
                    </p>
                    {activity.width && activity.height && (
                      <p className="text-xs text-gray-500">
                        {activity.width} × {activity.height}
                      </p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-12 text-gray-500">
            <p>No recent activity</p>
            <p className="text-sm mt-2">Start by uploading your first photos!</p>
          </div>
        )}
      </div>
    </div>
  );
}

