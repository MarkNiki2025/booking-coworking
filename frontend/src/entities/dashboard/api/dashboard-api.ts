import { api } from "@/lib/api/client";
import type { Dashboard } from "../types";

export const dashboardApi = {
  get: (signal?: AbortSignal) => api<Dashboard>("/dashboard", { signal }),
};
