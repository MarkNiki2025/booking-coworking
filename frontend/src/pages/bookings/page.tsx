"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { Pagination } from "@/components/pagination";
import { ErrorState } from "@/components/data-states/error-state";
import { useMyBookings } from "@/entities/booking/hooks/use-my-bookings";
import type { Booking, BookingTab } from "@/entities/booking/types";
import { CancelBookingDialog } from "@/entities/booking/components/cancel-booking-dialog";
import { useAuthStore } from "@/entities/user/store/store";
import { BookingsList } from "./components/bookings-list";
import { BookingsSkeleton } from "./components/bookings-skeleton";
import { BookingsTabs } from "./components/bookings-tabs";
import { useBookingsParams } from "./hooks/use-bookings-params";
import { useNow } from "@/lib/hooks/use-now";

const PAGE_SIZE = 10;

/** "My bookings": upcoming / past / cancelled tabs with cancellation. */
export function BookingsPage() {
  const t = useTranslations("Bookings");
  const { tab, page, setTab, setPage } = useBookingsParams();
  const { data, error, isLoading, reload } = useMyBookings({ tab, page, pageSize: PAGE_SIZE });
  const isAdmin = useAuthStore((s) => s.user?.role === "ADMIN");
  const now = useNow();

  // Kept apart from `open`, so the dialog text stays during the closing animation
  const [target, setTarget] = useState<Booking | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);

  // useApiQuery keeps the previous response while loading; rows of another tab would be
  // misleading (wrong actions), so remember which tab the shown data belongs to
  const [dataTab, setDataTab] = useState<BookingTab>(tab);
  if (!isLoading && dataTab !== tab) setDataTab(tab);

  // Cancelling the last row of the last page leaves an empty page: step back
  useEffect(() => {
    if (data && !isLoading && data.totalPages > 0 && page > data.totalPages) setPage(data.totalPages);
  }, [data, isLoading, page, setPage]);

  function openCancel(booking: Booking) {
    setTarget(booking);
    setDialogOpen(true);
  }

  return (
    <div className="grid gap-4">
      <h1 className="text-xl font-semibold">{t("title")}</h1>

      <BookingsTabs tab={tab} counts={data?.counts} onTabChange={setTab}>
        {error ? (
          <ErrorState error={error} onRetry={reload} isRetrying={isLoading} />
        ) : !data || (isLoading && dataTab !== tab) ? (
          <BookingsSkeleton />
        ) : (
          <div className="grid gap-4">
            <BookingsList
              bookings={data.items}
              tab={tab}
              now={now}
              isAdmin={isAdmin}
              isRefreshing={isLoading}
              onCancel={openCancel}
            />
            <Pagination page={page} totalPages={data.totalPages} onPageChange={setPage} className="justify-center" />
          </div>
        )}
      </BookingsTabs>

      <CancelBookingDialog booking={target} open={dialogOpen} onOpenChange={setDialogOpen} onChanged={reload} />
    </div>
  );
}
