"use client";

import { useFormatter, useLocale, useNow, useTranslations } from "next-intl";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { Pagination } from "@/components/pagination";
import { EmptyState } from "@/components/data-states/empty-state";
import { ErrorState } from "@/components/data-states/error-state";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { bookingApi } from "@/entities/booking/api/booking-api";
import { useAllBookings } from "@/entities/booking/hooks/use-all-bookings";
import type { Booking, BookingTab } from "@/entities/booking/types";
import { roomName } from "@/entities/room/room-name";
import { useErrorText } from "@/i18n/use-error-text";
import { ApiError } from "@/lib/api/client";
import type { AdminParams } from "../hooks/use-admin-params";
import { DATE_FORMAT, TIME_FORMAT } from "../utils/formats";
import { BookingsTable } from "./bookings-table";
import { TableSkeleton } from "./table-skeleton";

const PAGE_SIZE = 20;

const EMPTY_KEYS = {
  upcoming: "bookingsEmptyUpcoming",
  past: "bookingsEmptyPast",
  cancelled: "bookingsEmptyCancelled",
} as const;

/** Everyone's bookings with cancel; filter upcoming / past / cancelled in ?btab. */
export function BookingsPanel({ params }: { params: AdminParams }) {
  const t = useTranslations("Admin");
  const format = useFormatter();
  const locale = useLocale();
  const errorText = useErrorText();
  // Re-evaluated every minute, so a booking that just ended loses its cancel button
  const now = useNow({ updateInterval: 60_000 });
  const { page, bookingTab } = params;

  const query = useMemo(() => ({ tab: bookingTab, page, pageSize: PAGE_SIZE }), [bookingTab, page]);
  const { data, error, isLoading, reload } = useAllBookings(query);
  const bookings = data?.items ?? [];

  // Cancelling the last row of the last page (or a stale ?page link) leaves an empty page: step back
  const { setPage } = params;
  useEffect(() => {
    if (data && !isLoading && data.totalPages > 0 && page > data.totalPages) setPage(data.totalPages);
  }, [data, isLoading, page, setPage]);

  // Kept apart from `open`, so the dialog text stays during the closing animation
  const [toCancel, setToCancel] = useState<Booking | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);

  function openCancel(booking: Booking) {
    setToCancel(booking);
    setDialogOpen(true);
  }

  async function cancel() {
    if (!toCancel) return;
    try {
      await bookingApi.cancel(toCancel.id);
      toast.success(t("bookingCancelled"));
    } catch (err) {
      toast.error(errorText.error(err instanceof ApiError ? err.code : "UNKNOWN"));
    }
    // Reload either way: e.g. ALREADY_CANCELLED means the list is stale
    reload();
  }

  function cancelDescription(booking: Booking): string {
    const start = new Date(booking.startAt);
    return t("cancelDescription", {
      room: roomName(booking.room, locale),
      date: format.dateTime(start, DATE_FORMAT),
      time: format.dateTimeRange(start, new Date(booking.endAt), TIME_FORMAT),
      user: booking.user?.name ?? "—",
    });
  }

  const columns = [t("colRoom"), t("colUser"), t("colDateTime"), t("status"), ""];

  return (
    <section aria-labelledby="admin-bookings-title" className="rounded-xl border border-border/70 bg-card p-4 shadow-sm lg:p-6">
      <h2 id="admin-bookings-title" className="mb-4 text-base font-semibold">
        {t("tabBookings")}
      </h2>

      <Tabs value={bookingTab} onValueChange={(value) => params.setBookingTab(value as BookingTab)}>
        <TabsList aria-label={t("bookingsFilter")}>
          <TabsTrigger value="upcoming">{t("filterUpcoming")}</TabsTrigger>
          <TabsTrigger value="past">{t("filterPast")}</TabsTrigger>
          <TabsTrigger value="cancelled">{t("filterCancelled")}</TabsTrigger>
        </TabsList>

        {/* One panel for the active filter; its content follows bookingTab */}
        <TabsContent value={bookingTab} className="pt-2">
          {error ? (
            <ErrorState error={error} onRetry={reload} isRetrying={isLoading} />
          ) : !data ? (
            <TableSkeleton columns={columns} />
          ) : bookings.length === 0 ? (
            <EmptyState title={t(EMPTY_KEYS[bookingTab])} />
          ) : (
            <div aria-busy={isLoading} className={isLoading ? "opacity-60 transition-opacity" : undefined}>
              <BookingsTable bookings={bookings} now={now} onCancel={openCancel} />
              <Pagination
                page={page}
                totalPages={data.totalPages}
                onPageChange={params.setPage}
                className="mt-4 justify-center"
              />
            </div>
          )}
        </TabsContent>
      </Tabs>

      <ConfirmDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        title={t("cancelTitle")}
        description={toCancel ? cancelDescription(toCancel) : undefined}
        confirmLabel={t("cancelConfirm")}
        destructive
        onConfirm={cancel}
      />
    </section>
  );
}
