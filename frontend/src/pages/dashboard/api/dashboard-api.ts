import { api } from "@/lib/api/client";
import type { UserDashboard } from "../types";

export const dashboardApi = {
  get: (signal?: AbortSignal) => api<UserDashboard>("/dashboard", { signal }),
};
