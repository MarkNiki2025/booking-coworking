"use client";

import { useApiQuery } from "@/lib/api/use-api-query";
import { bookingApi } from "../api/booking-api";
import type { AllBookingsQuery } from "../types";

/** Admin only */
export function useAllBookings(query: AllBookingsQuery = {}) {
  return useApiQuery(JSON.stringify(query), (signal) => bookingApi.all(query, signal));
}
