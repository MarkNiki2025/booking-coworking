"use client";

import { useFormatter, useLocale, useTranslations } from "next-intl";
import { toast } from "sonner";
import { ConfirmDialog } from "@/components/confirm-dialog";
import type { Room } from "@/entities/room/types";
import { roomName } from "@/entities/room/room-name";
import { useErrorText } from "@/i18n/use-error-text";
import { ApiError } from "@/lib/api/client";
import { bookingApi } from "../api/booking-api";

/** What the dialog needs to know about the booking; a full Booking fits as is. */
export interface CancelTarget {
  id: string;
  room: Pick<Room, "nameUk" | "nameEn">;
  /** ISO date-time (UTC) */
  startAt: string;
  endAt: string;
}

interface CancelBookingDialogProps {
  /** Kept while the dialog animates out, so the text doesn't vanish */
  booking: CancelTarget | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Called after any answer that may have changed the data on the server */
  onChanged: () => void;
}

/** "Cancel the booking?" → POST /bookings/:id/cancel with a toast for the result. */
export function CancelBookingDialog({ booking, open, onOpenChange, onChanged }: CancelBookingDialogProps) {
  const t = useTranslations("CancelBooking");
  const locale = useLocale();
  const format = useFormatter();
  const errorText = useErrorText();

  const description = booking
    ? t("description", {
        room: roomName(booking.room, locale),
        date: format.dateTime(new Date(booking.startAt), { day: "2-digit", month: "2-digit" }),
        time: format.dateTimeRange(new Date(booking.startAt), new Date(booking.endAt), {
          hour: "2-digit",
          minute: "2-digit",
        }),
      })
    : undefined;

  async function confirm(): Promise<boolean> {
    if (!booking) return true;
    try {
      await bookingApi.cancel(booking.id);
      toast.success(t("success"));
      onChanged();
      return true;
    } catch (error) {
      const code = error instanceof ApiError ? error.code : "UNKNOWN";
      toast.error(errorText.error(code));
      // A network error can be retried from the same dialog; any other answer means
      // the booking changed on the server (too late, already cancelled…), so refresh the data
      if (code === "NETWORK_ERROR") return false;
      onChanged();
      return true;
    }
  }

  return (
    <ConfirmDialog
      open={open}
      onOpenChange={onOpenChange}
      title={t("title")}
      description={description}
      confirmLabel={t("confirm")}
      destructive
      onConfirm={confirm}
    />
  );
}
