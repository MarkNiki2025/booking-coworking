"use client";

import { useCallback } from "react";
import type { BookingTab } from "@/entities/booking/types";
import { intParam, useQueryParams } from "@/lib/hooks/use-query-params";

export const BOOKING_TABS = ["upcoming", "past", "cancelled"] as const satisfies readonly BookingTab[];

function isBookingTab(value: unknown): value is BookingTab {
  return typeof value === "string" && (BOOKING_TABS as readonly string[]).includes(value);
}

/** `/bookings?tab=upcoming|past|cancelled&page=2` */
export function useBookingsParams() {
  const { get, set } = useQueryParams();
  const rawTab = get("tab");
  const tab: BookingTab = isBookingTab(rawTab) ? rawTab : "upcoming";
  const page = intParam(get("page"), 1);

  const setTab = useCallback(
    (next: unknown) => {
      if (!isBookingTab(next)) return;
      // Default values stay out of the URL; a new tab always starts from page 1
      set({ tab: next === "upcoming" ? null : next, page: null });
    },
    [set],
  );

  const setPage = useCallback((next: number) => set({ page: next > 1 ? next : null }), [set]);

  return { tab, page, setTab, setPage };
}
