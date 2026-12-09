"use client";

import { useTranslations } from "next-intl";
import { toast } from "sonner";

import { ConfirmDialog } from "@/components/confirm-dialog";
import { bookingApi } from "@/entities/booking/api/booking-api";
import type { ScheduleItem } from "@/entities/booking/types";
import { useErrorText } from "@/i18n/use-error-text";
import { ApiError } from "@/lib/api/client";

interface CancelBookingDialogProps {
  booking: ScheduleItem | null;
  onClose: () => void;
  onCancelled: () => void;
}

export function CancelBookingDialog({ booking, onClose, onCancelled }: CancelBookingDialogProps) {
  const t = useTranslations("Schedule");
  const errorText = useErrorText();

  async function cancel() {
    if (!booking) return false;
    try {
      await bookingApi.cancel(booking.id);
      toast.success(t("cancelled"));
      onCancelled();
      return true;
    } catch (error) {
      toast.error(errorText.error(error instanceof ApiError ? error.code : "UNKNOWN"));
      return false;
    }
  }

  return (
    <ConfirmDialog
      open={booking !== null}
      onOpenChange={(open) => !open && onClose()}
      title={t("cancelTitle")}
      description={t("cancelDescription")}
      confirmLabel={t("cancelBooking")}
      destructive
      onConfirm={cancel}
    />
  );
}
