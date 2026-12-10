"use client";

import { useFormatter, useLocale, useTranslations } from "next-intl";
import { Card } from "@/components/ui/card";
import type { Booking } from "@/entities/booking/types";
import { Link } from "@/i18n/navigation";
import { ROUTES } from "@/lib/routes";
import { roomName } from "@/entities/room/room-name";

interface UpcomingBookingsProps {
  bookings: Booking[];
  className?: string;
}

/** Up to three nearest bookings of the current user. */
export function UpcomingBookings({ bookings, className }: UpcomingBookingsProps) {
  const t = useTranslations("Dashboard");
  const format = useFormatter();
  const locale = useLocale();

  return (
    <Card className={`px-4 ${className ?? ""}`}>
      <div className="flex items-baseline justify-between gap-2">
        <h2 className="text-base font-semibold">{t("upcoming")}</h2>
        <Link
          href={ROUTES.bookings}
          className="text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
        >
          {t("allBookings")}
        </Link>
      </div>

      {bookings.length === 0 ? (
        <p className="text-sm text-muted-foreground">{t("upcomingEmpty")}</p>
      ) : (
        <ul className="grid gap-4">
          {bookings.map((booking) => {
            const start = new Date(booking.startAt);
            const end = new Date(booking.endAt);
            return (
              <li key={booking.id} className="grid gap-0.5">
                <span className="text-base">{roomName(booking.room, locale)}</span>
                <span className="text-sm text-muted-foreground tabular-nums">
                  {format.dateTime(start, { day: "2-digit", month: "2-digit" })} ·{" "}
                  {format.dateTimeRange(start, end, { hour: "2-digit", minute: "2-digit" })}
                </span>
              </li>
            );
          })}
        </ul>
      )}
    </Card>
  );
}
