"use client";

import { useTranslations } from "next-intl";
import type { BookingDisplayStatus } from "../utils/booking-status";

const STYLES: Record<BookingDisplayStatus, string> = {
  active: "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400",
  cancelled: "bg-red-50 text-red-700 dark:bg-red-950/40 dark:text-red-400",
  finished: "bg-muted text-muted-foreground",
};

const KEYS = {
  active: "bookingActive",
  cancelled: "bookingCancelledStatus",
  finished: "bookingFinished",
} as const;

export function BookingStatusBadge({ status }: { status: BookingDisplayStatus }) {
  const t = useTranslations("Admin");
  return <span className={`rounded-full px-3 py-1 text-sm ${STYLES[status]}`}>{t(KEYS[status])}</span>;
}
