"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";

import { EmptyState } from "@/components/data-states/empty-state";
import { ErrorState } from "@/components/data-states/error-state";
import {
  CancelBookingDialog,
  type CancelTarget,
} from "@/entities/booking/components/cancel-booking-dialog";
import type { ScheduleItem, ScheduleQuery } from "@/entities/booking/types";
import { useAuthStore } from "@/entities/user/store/store";
import { startOfWeek } from "@/lib/time";
import { BookingDialog } from "./components/booking-dialog";
import { DayTimeline } from "./components/day-timeline";
import { ScheduleHeader } from "./components/schedule-header";
import { ScheduleSkeleton } from "./components/schedule-skeleton";
import { WeekView } from "./components/week-view";
import { useNow } from "@/lib/hooks/use-now";
import { useScheduleData } from "./hooks/use-schedule-data";
import { useScheduleParams } from "./hooks/use-schedule-params";
import { bookingsForDay } from "./utils/timeline";

export function SchedulePage() {
  const t = useTranslations("Schedule");
  const now = useNow();
  const isAdmin = useAuthStore((s) => s.user?.role === "ADMIN");
  const params = useScheduleParams();
  const { date, view } = params;

  const weekStart = startOfWeek(date);
  const query: ScheduleQuery = view === "week" ? { date: weekStart, days: 7 } : { date, days: 1 };
  const schedule = useScheduleData(query);
  const data = schedule.data;

  // Kept apart from `open`, so the dialog text stays during the closing animation
  const [cancelTarget, setCancelTarget] = useState<CancelTarget | null>(null);
  const [cancelOpen, setCancelOpen] = useState(false);

  function openCancel(item: ScheduleItem) {
    const room = data?.rooms.find((r) => r.id === item.roomId);
    if (!room) return;
    setCancelTarget({ id: item.id, room, startAt: item.startAt, endAt: item.endAt });
    setCancelOpen(true);
  }

  return (
    <div>
      <ScheduleHeader
        date={date}
        today={params.today}
        view={view}
        onStep={params.step}
        onToday={() => params.setDate(params.today)}
        onViewChange={params.setView}
      />

      {schedule.error ? (
        <ErrorState error={schedule.error} onRetry={schedule.reload} />
      ) : !data ? (
        <ScheduleSkeleton view={view} />
      ) : data.rooms.length === 0 ? (
        <EmptyState title={t("empty")} description={t("emptyHint")} />
      ) : view === "week" ? (
        <WeekView
          key={weekStart}
          weekStart={weekStart}
          rooms={data.rooms}
          bookings={data.bookings}
          now={now}
          isAdmin={isAdmin}
          onSelect={params.openBooking}
          onCancel={openCancel}
        />
      ) : (
        <DayTimeline
          rooms={data.rooms}
          bookings={bookingsForDay(data.bookings, date)}
          dateKey={date}
          now={now}
          isAdmin={isAdmin}
          onSelect={(roomId, minute) => params.openBooking(roomId, date, minute)}
          onCancel={openCancel}
        />
      )}

      <BookingDialog
        // Waits for the rooms so a link with ?book= can preselect its room
        open={params.bookRoomId !== null && data !== undefined}
        rooms={data?.rooms ?? []}
        initialRoomId={params.bookRoomId}
        initialDate={date}
        initialStart={params.bookStart}
        now={now}
        onClose={params.closeBooking}
        onCreated={() => {
          params.closeBooking();
          schedule.reload();
        }}
      />

      <CancelBookingDialog
        booking={cancelTarget}
        open={cancelOpen}
        onOpenChange={setCancelOpen}
        onChanged={schedule.reload}
      />
    </div>
  );
}
