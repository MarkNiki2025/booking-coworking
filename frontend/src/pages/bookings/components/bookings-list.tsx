"use client";

import { useTranslations } from "next-intl";
import { EmptyState } from "@/components/errors/empty-state";
import { buttonVariants } from "@/components/ui/button";
import type { Booking, BookingTab } from "@/entities/booking/types";
import { Link } from "@/i18n/navigation";
import { ROUTES } from "@/lib/routes";
import { BookingItem } from "./booking-item";

interface BookingsListProps {
  bookings: Booking[];
  tab: BookingTab;
  now: Date;
  isAdmin: boolean;
  /** A newer page or tab is loading: keep the old rows, but dimmed */
  isRefreshing: boolean;
  onCancel: (booking: Booking) => void;
}

/** Booking cards of one tab, or the tab's empty state. */
export function BookingsList({ bookings, tab, now, isAdmin, isRefreshing, onCancel }: BookingsListProps) {
  const t = useTranslations("Bookings");

  if (bookings.length === 0) {
    return tab === "upcoming" ? (
      <EmptyState
        title={t("empty.upcoming")}
        action={
          <Link href={ROUTES.schedule} className={buttonVariants()}>
            {t("empty.upcomingAction")}
          </Link>
        }
      />
    ) : (
      <EmptyState title={tab === "past" ? t("empty.past") : t("empty.cancelled")} />
    );
  }

  return (
    <ul aria-busy={isRefreshing} className={`grid gap-3 transition-opacity ${isRefreshing ? "opacity-60" : ""}`}>
      {bookings.map((booking) => (
        <li key={booking.id}>
          <BookingItem booking={booking} tab={tab} now={now} isAdmin={isAdmin} onCancel={onCancel} />
        </li>
      ))}
    </ul>
  );
}
