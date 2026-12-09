"use client";

import { useState } from "react";
import { useSchedule } from "@/entities/booking/hooks/use-schedule";
import type { Schedule, ScheduleQuery } from "@/entities/booking/types";

/**
 * useSchedule keeps the previous period's data while the next one loads.
 * Here that data is shown only for the same period (e.g. a reload after booking),
 * so switching dates shows the skeleton instead of a misleading empty timeline.
 */
export function useScheduleData(query: ScheduleQuery) {
  const result = useSchedule(query);
  const key = JSON.stringify(query);
  const [shown, setShown] = useState<{ key: string; data: Schedule } | null>(null);

  if (!result.isLoading && !result.error && result.data && (!shown || shown.key !== key || shown.data !== result.data)) {
    // Updating state during render is React's pattern for deriving from changing input
    setShown({ key, data: result.data });
  }

  const data = shown?.key === key ? shown.data : undefined;
  return {
    data,
    error: result.error,
    isLoading: data === undefined && result.isLoading,
    reload: result.reload,
  };
}
