import { useState } from "react";
import { useHealth } from "../hooks/useHealth";
import { HealthIndicatorPresenter } from "./HealthIndicatorPresenter";
import type { HealthIndicatorProps } from "../model/component/health-component.types";

export function HealthIndicator({ showDetails = false, className }: HealthIndicatorProps) {
  const [expanded, setExpanded] = useState(false);
  const { data: health, isLoading, isError, error } = useHealth();

  return (
    <HealthIndicatorPresenter
      health={health || null}
      isLoading={isLoading}
      isError={isError}
      error={error || null}
      expanded={expanded}
      showDetails={showDetails}
      className={className}
      onToggleExpanded={() => setExpanded(!expanded)}
    />
  );
}

