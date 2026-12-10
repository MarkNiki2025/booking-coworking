"use client";

import { useLocale, useTranslations } from "next-intl";
import { toast } from "sonner";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { bookingApi } from "@/entities/booking/api/booking-api";
import type { Booking } from "@/entities/booking/types";
import { roomName } from "@/entities/room/room-name";
import { useErrorText } from "@/i18n/use-error-text";
import { ApiError } from "@/lib/api/client";
import { useBookingFormat } from "../hooks/use-booking-format";

interface CancelBookingDialogProps {
  /** Kept while the dialog animates out, so the text doesn't vanish */
  booking: Booking | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Called after any answer that may have changed the list */
  onChanged: () => void;
}

/** "Cancel the booking?" → POST /bookings/:id/cancel with a toast for the result. */
export function CancelBookingDialog({ booking, open, onOpenChange, onChanged }: CancelBookingDialogProps) {
  const t = useTranslations("Bookings");
  const locale = useLocale();
  const fmt = useBookingFormat();
  const errorText = useErrorText();

  const description = booking
    ? t("cancelDialog.description", {
        room: roomName(booking.room, locale),
        date: fmt.date(new Date(booking.startAt)),
        time: fmt.timeRange(new Date(booking.startAt), new Date(booking.endAt)),
      })
    : undefined;

  async function confirm(): Promise<boolean> {
    if (!booking) return true;
    try {
      await bookingApi.cancel(booking.id);
      toast.success(t("cancelSuccess"));
      onChanged();
      return true;
    } catch (error) {
      const code = error instanceof ApiError ? error.code : "UNKNOWN";
      toast.error(errorText.error(code));
      // A network error can be retried from the same dialog; any other answer means
      // the booking changed on the server (too late, already cancelled…), so refresh the list
      if (code === "NETWORK_ERROR") return false;
      onChanged();
      return true;
    }
  }

  return (
    <ConfirmDialog
      open={open}
      onOpenChange={onOpenChange}
      title={t("cancelDialog.title")}
      description={description}
      confirmLabel={t("cancelDialog.confirm")}
      destructive
      onConfirm={confirm}
    />
  );
}
