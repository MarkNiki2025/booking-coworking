"use client";

import { useApiQuery } from "@/lib/api/use-api-query";
import { bookingApi } from "../api/booking-api";
import type { ScheduleQuery } from "../types";

export function useSchedule(query: ScheduleQuery) {
  return useApiQuery(JSON.stringify(query), (signal) => bookingApi.schedule(query, signal));
}
