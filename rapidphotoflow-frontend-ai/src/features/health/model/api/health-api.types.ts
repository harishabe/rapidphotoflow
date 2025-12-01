/**
 * API response interfaces for health API
 */

import type { HealthStatusType } from "../../enum/HealthStatusType";

export interface HealthStatus {
  status: HealthStatusType;
  timestamp: string;
  uptime: number;
  memory: {
    rss: number;
    heapTotal: number;
    heapUsed: number;
    external: number;
  };
}

