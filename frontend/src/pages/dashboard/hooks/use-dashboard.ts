"use client";

import { dashboardApi } from "../api/dashboard-api";
import { useApiQuery } from "@/lib/api/use-api-query";

export function useDashboard() {
  return useApiQuery("dashboard", (signal) => dashboardApi.get(signal));
}
