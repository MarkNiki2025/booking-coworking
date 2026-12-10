"use client";

import { dashboardApi } from "../api/dashboard-api";
import { useApiQuery } from "@/lib/api/use-api-query";

/** Loads the overview numbers for the dashboard page. */
export function useDashboard() {
  return useApiQuery("dashboard", (signal) => dashboardApi.get(signal));
}
