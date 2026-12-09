"use client";

import { useApiQuery } from "@/lib/api/use-api-query";
import { dashboardApi } from "../api/dashboard-api";

export function useDashboard() {
  return useApiQuery("dashboard", (signal) => dashboardApi.get(signal));
}
