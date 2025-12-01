import { useQuery } from "@tanstack/react-query";
import { fetchRecentActivity, RecentActivity } from "../api/dashboard-api";

/**
 * Hook to fetch recent activity
 */
export function useRecentActivity(limit: number = 10) {
  return useQuery<RecentActivity[]>({
    queryKey: ["recentActivity", limit],
    queryFn: () => fetchRecentActivity(limit),
    staleTime: 30000, // 30 seconds
    refetchOnWindowFocus: true,
  });
}

