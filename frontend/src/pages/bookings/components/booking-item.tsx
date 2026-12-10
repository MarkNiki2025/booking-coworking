"use client";

import { useId } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import type { Booking, BookingTab } from "@/entities/booking/types";
import { roomName } from "@/entities/room/room-name";
import { Link } from "@/i18n/navigation";
import { ROUTES } from "@/lib/routes";
import { kyivDateKey } from "@/lib/time";
import { useBookingFormat } from "../hooks/use-booking-format";
import { canCancelBooking, isInProgress } from "../utils/booking-status";

interface BookingItemProps {
  booking: Booking;
  tab: BookingTab;
  now: Date;
  isAdmin: boolean;
  onCancel: (booking: Booking) => void;
}

/** One booking: room (links to its day in the schedule), when, status and the cancel action. */
export function BookingItem({ booking, tab, now, isAdmin, onCancel }: BookingItemProps) {
  const t = useTranslations("Bookings");
  const locale = useLocale();
  const fmt = useBookingFormat();
  const hintId = useId();

  const start = new Date(booking.startAt);
  const end = new Date(booking.endAt);
  const name = roomName(booking.room, locale);
  const date = fmt.date(start);
  const time = fmt.timeRange(start, end);
  const cancelledAt = booking.cancelledAt ? new Date(booking.cancelledAt) : null;
  const inProgress = tab === "upcoming" && isInProgress(booking, now);
  const cancellable = canCancelBooking(booking, now, isAdmin);

  const cancelButton = (
    <Button
      variant="outline"
      onClick={() => onCancel(booking)}
      disabled={!cancellable}
      aria-label={t("cancelAria", { room: name, date, time })}
      aria-describedby={cancellable ? undefined : hintId}
    >
      {t("cancel")}
    </Button>
  );

  return (
    <Card className="flex-row flex-wrap items-center justify-between gap-3 px-4">
      <div className="grid min-w-0 gap-0.5">
        <div className="flex flex-wrap items-center gap-2">
          <Link
            href={{ pathname: ROUTES.schedule, query: { date: kyivDateKey(start) } }}
            className="truncate text-base font-semibold underline-offset-4 hover:underline focus-visible:underline"
          >
            {name}
          </Link>
          {inProgress && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-medium text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-300">
              <span aria-hidden className="size-1.5 rounded-full bg-current" />
              {t("inProgress")}
            </span>
          )}
        </div>
        <span className="text-sm text-muted-foreground tabular-nums">{t("when", { date, time })}</span>
        {tab === "cancelled" && cancelledAt && (
          <span className="text-sm text-muted-foreground tabular-nums">
            {t("cancelledAt", { date: fmt.date(cancelledAt), time: fmt.time(cancelledAt) })}
          </span>
        )}
      </div>

      {tab === "upcoming" &&
        (cancellable ? (
          cancelButton
        ) : (
          <div className="grid justify-items-end gap-1">
            {/* Disabled buttons get no pointer or focus events, so the tooltip sits on a wrapper */}
            <Tooltip>
              <TooltipTrigger render={<span tabIndex={0} />} aria-describedby={hintId} className="rounded-lg outline-none focus-visible:ring-3 focus-visible:ring-ring/50">
                {cancelButton}
              </TooltipTrigger>
              <TooltipContent>{t("cancelTooLate")}</TooltipContent>
            </Tooltip>
            {/* Tooltips don't open on touch, so small screens show the hint as text */}
            <span id={hintId} className="max-w-56 text-right text-xs text-muted-foreground sm:hidden">
              {t("cancelTooLate")}
            </span>
          </div>
        ))}
    </Card>
  );
}
