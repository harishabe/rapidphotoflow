import { useMemo } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";
import { CATEGORY_INFO } from "@/features/classification/enum/EventCategory";
import type { EventCategory } from "@/features/classification/enum/EventCategory";
import { Skeleton } from "@/lib/ui/skeleton";

interface CategoryAnalyticsChartProps {
  byCategory?: Record<string, number>;
  isLoading?: boolean;
}

// Color palette for categories
const COLORS = [
  "#8b5cf6", // violet-500
  "#ec4899", // pink-500
  "#06b6d4", // cyan-500
  "#10b981", // emerald-500
  "#f59e0b", // amber-500
  "#ef4444", // red-500
  "#3b82f6", // blue-500
  "#84cc16", // lime-500
  "#f97316", // orange-500
  "#6366f1", // indigo-500
  "#14b8a6", // teal-500
  "#a855f7", // purple-500
  "#64748b", // slate-500
];

export function CategoryAnalyticsChart({
  byCategory = {},
  isLoading = false,
}: CategoryAnalyticsChartProps) {
  const chartData = useMemo(() => {
    if (!byCategory || Object.keys(byCategory).length === 0) {
      console.log('[CategoryAnalyticsChart] No category data:', { byCategory, isLoading });
      return [];
    }

    const data = Object.entries(byCategory)
      .map(([category, count]) => {
        const categoryInfo = CATEGORY_INFO[category as EventCategory];
        return {
          category: categoryInfo?.label || category,
          emoji: categoryInfo?.emoji || "📁",
          count: Number(count) || 0,
          fullLabel: `${categoryInfo?.emoji || "📁"} ${categoryInfo?.label || category}`,
        };
      })
      .filter(item => item.count > 0) // Filter out zero counts
      .sort((a, b) => b.count - a.count) // Sort by count descending
      .slice(0, 15); // Show top 15 categories

    console.log('[CategoryAnalyticsChart] Chart data:', { 
      totalCategories: Object.keys(byCategory).length,
      chartDataLength: data.length,
      sample: data[0] 
    });

    return data;
  }, [byCategory]);

  if (isLoading) {
    return (
      <div className="bg-white rounded-xl p-6 border border-gray-200">
        <div className="mb-4">
          <Skeleton className="h-6 w-48 mb-2" />
          <Skeleton className="h-4 w-64" />
        </div>
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  // Show empty state if no data and not loading
  if (chartData.length === 0 && !isLoading) {
    return (
      <div className="bg-white rounded-xl p-6 border border-gray-200">
        <div className="mb-4">
          <h3 className="text-lg font-semibold text-gray-900 mb-1">
            Photos by Category
          </h3>
          <p className="text-sm text-gray-500">
            No categorized photos yet. Upload and classify photos to see analytics.
          </p>
        </div>
        <div className="h-64 flex items-center justify-center text-gray-400">
          <div className="text-center">
            <p className="text-sm">No data available</p>
            <p className="text-xs text-gray-400 mt-2">
              Use the "Classify All Images" button in AI Modify to categorize your photos
            </p>
          </div>
        </div>
      </div>
    );
  }
  
  // Don't render anything if loading or no data
  if (chartData.length === 0) {
    return null;
  }

  const totalPhotos = chartData.reduce((sum, item) => sum + item.count, 0);

  return (
    <div className="bg-white rounded-xl p-6 border border-gray-200">
      <div className="mb-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-1">
          Photos by Category
        </h3>
        <p className="text-sm text-gray-500">
          Distribution of {totalPhotos} categorized photos across {chartData.length} categories
        </p>
      </div>

      <ResponsiveContainer width="100%" height={400}>
        <BarChart
          data={chartData}
          margin={{
            top: 20,
            right: 30,
            left: 20,
            bottom: 60,
          }}
        >
          <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
          <XAxis
            dataKey="fullLabel"
            angle={-45}
            textAnchor="end"
            height={100}
            tick={{ fontSize: 12 }}
            interval={0}
          />
          <YAxis
            label={{ value: "Number of Photos", angle: -90, position: "insideLeft" }}
            tick={{ fontSize: 12 }}
          />
          <Tooltip
            content={({ active, payload }) => {
              if (active && payload && payload.length) {
                const data = payload[0].payload;
                return (
                  <div className="bg-white p-3 border border-gray-200 rounded-lg shadow-lg">
                    <p className="font-semibold text-gray-900 mb-1">
                      {data.fullLabel}
                    </p>
                    <p className="text-sm text-gray-600">
                      <span className="font-medium">{data.count}</span>{" "}
                      {data.count === 1 ? "photo" : "photos"}
                    </p>
                    <p className="text-xs text-gray-500 mt-1">
                      {((data.count / totalPhotos) * 100).toFixed(1)}% of total
                    </p>
                  </div>
                );
              }
              return null;
            }}
          />
          <Bar dataKey="count" radius={[8, 8, 0, 0]}>
            {chartData.map((entry, index) => (
              <Cell
                key={`cell-${index}`}
                fill={COLORS[index % COLORS.length]}
              />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>

      {/* Category Legend */}
      <div className="mt-6 pt-6 border-t border-gray-200">
        <p className="text-sm font-medium text-gray-700 mb-3">Top Categories:</p>
        <div className="flex flex-wrap gap-3">
          {chartData.slice(0, 8).map((item, index) => (
            <div
              key={item.category}
              className="flex items-center gap-2 px-3 py-1.5 bg-gray-50 rounded-lg"
            >
              <span className="text-sm">{item.emoji}</span>
              <span className="text-sm font-medium text-gray-700">
                {item.category}
              </span>
              <span
                className="text-xs font-semibold text-gray-500"
                style={{ color: COLORS[index % COLORS.length] }}
              >
                {item.count}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

