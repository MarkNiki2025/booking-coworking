"use client";

import { useApiQuery } from "@/lib/api/use-api-query";
import { bookingApi } from "../api/booking-api";
import type { MyBookingsQuery } from "../types";

export function useMyBookings(query: MyBookingsQuery = {}) {
  return useApiQuery(JSON.stringify(query), (signal) => bookingApi.my(query, signal));
}
