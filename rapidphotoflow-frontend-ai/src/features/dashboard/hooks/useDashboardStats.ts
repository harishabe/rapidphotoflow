import { useQuery } from "@tanstack/react-query";
import { fetchDashboardStats, DashboardStats } from "../api/dashboard-api";

/**
 * Hook for fetching dashboard statistics
 */
export function useDashboardStats() {
  return useQuery<DashboardStats, Error>({
    queryKey: ["dashboard-stats"],
    queryFn: fetchDashboardStats,
    staleTime: 30000, // 30 seconds
    refetchOnWindowFocus: true,
  });
}

