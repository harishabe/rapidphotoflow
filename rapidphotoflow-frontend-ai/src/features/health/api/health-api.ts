import { env } from "@/app/config/env";
import type { HealthStatus } from "../model/api/health-api.types";

// Re-export types for backward compatibility
export type { HealthStatus } from "../model/api/health-api.types";

// Get API base URL
const getApiUrl = () => env.API_URL || "http://localhost:3000";

export async function getHealthStatus(): Promise<HealthStatus> {
  const response = await fetch(`${getApiUrl()}/health`, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
    },
  });

  if (!response.ok) {
    throw new Error("Health check failed");
  }

  return response.json();
}
