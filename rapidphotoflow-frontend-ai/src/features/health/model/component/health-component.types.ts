/**
 * Component props interfaces for health components
 */

import type { HealthStatus } from "../api/health-api.types";

export interface HealthIndicatorProps {
  showDetails?: boolean;
  className?: string;
}

export interface HealthIndicatorPresenterProps {
  health: HealthStatus | null;
  isLoading: boolean;
  isError: boolean;
  error: Error | null;
  expanded: boolean;
  showDetails?: boolean;
  className?: string;
  onToggleExpanded: () => void;
}

