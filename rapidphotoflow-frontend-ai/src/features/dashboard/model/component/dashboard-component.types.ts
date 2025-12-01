/**
 * Component props interfaces for dashboard components
 */

import type { DashboardStats, RecentActivity } from "../api/dashboard-api.types";
import type { CLIPClassificationStats } from "@/features/ai-modify/api/clip-api";

export interface DashboardPresenterProps {
  userFirstName?: string;
  stats: DashboardStats | null;
  isLoading: boolean;
  recentActivity: RecentActivity[] | null;
  isLoadingActivity: boolean;
  clipStats: CLIPClassificationStats | null;
  isLoadingClipStats: boolean;
}

