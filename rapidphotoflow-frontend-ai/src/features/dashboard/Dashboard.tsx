import { useAuth } from "@/features/auth/context/AuthContext";
import { useDashboardStats } from "./hooks/useDashboardStats";
import { useRecentActivity } from "./hooks/useRecentActivity";
import { useCLIPStats } from "@/features/ai-modify/hooks/useCLIP";
import { DashboardPresenter } from "./components/DashboardPresenter";

export default function Dashboard() {
  const { userProfile } = useAuth();
  const { data: stats, isLoading } = useDashboardStats();
  const { data: recentActivity, isLoading: isLoadingActivity } = useRecentActivity(10);
  const { data: clipStats, isLoading: isLoadingClipStats } = useCLIPStats();

  return (
    <DashboardPresenter
      userFirstName={userProfile?.firstName}
      stats={stats || null}
      isLoading={isLoading}
      recentActivity={recentActivity || null}
      isLoadingActivity={isLoadingActivity}
      clipStats={clipStats || null}
      isLoadingClipStats={isLoadingClipStats}
    />
  );
}
