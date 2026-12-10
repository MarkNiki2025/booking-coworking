import { api } from "@/lib/api/client";
import type { UserDashboard } from "../types";

export const dashboardApi = {
  /** Overview numbers of the signed-in user */
  get: (signal?: AbortSignal) => api<UserDashboard>("/dashboard", { signal }),
};
