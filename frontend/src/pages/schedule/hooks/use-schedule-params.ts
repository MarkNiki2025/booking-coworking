"use client";

import { useCallback } from "react";
import { addDays, formatMinutes, parseMinutes, todayKyiv } from "@/lib/time";
import { useQueryParams } from "@/lib/hooks/use-query-params";
import { validDateKey } from "../utils/timeline";

export type ScheduleView = "day" | "week";

/**
 * The URL is the only source of truth for the date, view and open booking modal:
 * /schedule?date=YYYY-MM-DD&view=day|week&book=<roomId>&start=HH:MM
 */
export function useScheduleParams() {
  const { get, set } = useQueryParams();

  const today = todayKyiv();
  const date = validDateKey(get("date")) ?? today;
  const view: ScheduleView = get("view") === "week" ? "week" : "day";
  // `room` is the old name of `book`, still accepted for existing links
  const bookRoomId = get("book") ?? get("room");
  const bookStart = parseMinutes(get("start"));

  // Date and view changes push a history entry so Back / Forward walk through them
  const setDate = useCallback(
    (next: string) => set({ date: next === today ? null : next }, { push: true }),
    [set, today],
  );

  const step = useCallback(
    (direction: -1 | 1) => setDate(addDays(date, direction * (view === "week" ? 7 : 1))),
    [date, setDate, view],
  );

  const setView = useCallback(
    (next: ScheduleView) => set({ view: next === "week" ? "week" : null }, { push: true }),
    [set],
  );

  const openBooking = useCallback(
    (roomId: string, dateKey: string, minute: number) =>
      set({ book: roomId, room: null, start: formatMinutes(minute), date: dateKey === today ? null : dateKey }),
    [set, today],
  );

  const closeBooking = useCallback(() => set({ book: null, room: null, start: null }), [set]);

  return {
    today,
    date,
    view,
    bookRoomId,
    bookStart,
    setDate,
    step,
    setView,
    openBooking,
    closeBooking,
  };
}
