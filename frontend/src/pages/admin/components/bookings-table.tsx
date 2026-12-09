"use client";

import { useFormatter, useLocale, useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import type { Booking } from "@/entities/booking/types";
import { roomName } from "@/entities/room/room-name";
import { bookingDisplayStatus } from "../utils/booking-status";
import { DATE_FORMAT, TIME_FORMAT } from "../utils/formats";
import { BookingStatusBadge } from "./booking-status-badge";


interface BookingsTableProps {
  bookings: Booking[];
  now: Date;
  onCancel: (booking: Booking) => void;
}

export function BookingsTable({ bookings, now, onCancel }: BookingsTableProps) {
  const t = useTranslations("Admin");
  const format = useFormatter();
  const locale = useLocale();

  return (
    <Table>
      <TableHeader>
        <TableRow className="border-border/70 hover:bg-transparent">
          <TableHead className="h-12 font-bold">{t("colRoom")}</TableHead>
          <TableHead className="h-12 font-bold">{t("colUser")}</TableHead>
          <TableHead className="h-12 font-bold">{t("colDateTime")}</TableHead>
          <TableHead className="h-12 font-bold">{t("status")}</TableHead>
          <TableHead className="h-12">
            <span className="sr-only">{t("actions")}</span>
          </TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {bookings.map((booking) => {
          const start = new Date(booking.startAt);
          const end = new Date(booking.endAt);
          const status = bookingDisplayStatus(booking, now);
          const room = roomName(booking.room, locale);
          return (
            <TableRow key={booking.id} className="border-border/70">
              <TableCell className="py-4 text-base">{room}</TableCell>
              <TableCell className="py-4">
                {booking.user ? (
                  <div className="grid">
                    <span>{booking.user.name}</span>
                    <span className="text-xs text-muted-foreground">{booking.user.email}</span>
                  </div>
                ) : (
                  <span className="text-muted-foreground">—</span>
                )}
              </TableCell>
              <TableCell className="py-4 tabular-nums">
                <div className="grid">
                  <span>{format.dateTime(start, DATE_FORMAT)}</span>
                  <span className="text-muted-foreground">
                    {format.dateTimeRange(start, end, TIME_FORMAT)}
                  </span>
                </div>
              </TableCell>
              <TableCell className="py-4">
                <BookingStatusBadge status={status} />
              </TableCell>
              <TableCell className="py-4 text-right">
                {/* Admins may cancel at any time until the booking has ended */}
                {status === "active" && (
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={() => onCancel(booking)}
                    aria-label={t("cancelBookingOf", { room, date: format.dateTime(start, DATE_FORMAT) })}
                  >
                    {t("cancelBooking")}
                  </Button>
                )}
              </TableCell>
            </TableRow>
          );
        })}
      </TableBody>
    </Table>
  );
}
