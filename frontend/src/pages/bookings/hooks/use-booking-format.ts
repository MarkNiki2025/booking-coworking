"use client";

import { useFormatter } from "next-intl";

export function useBookingFormat() {
  const format = useFormatter();

  return {
    date: (date: Date) => format.dateTime(date, { day: "2-digit", month: "2-digit" }),
    timeRange: (start: Date, end: Date) =>
      format.dateTimeRange(start, end, { hour: "2-digit", minute: "2-digit" }),
    time: (date: Date) => format.dateTime(date, { hour: "2-digit", minute: "2-digit" }),
  };
}
