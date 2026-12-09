import type { ScheduleItem } from "@/entities/booking/types";
import { BOOKING_RULES, kyivDateKey, kyivMinutes, kyivToDate } from "@/lib/time";

/** Width of one half-hour column, px */
export const COLUMN_WIDTH = 48;
/** Width of the sticky room-name column, px */
export const ROOM_COLUMN_WIDTH = 140;
export const HALF_HOUR_COUNT =
  (BOOKING_RULES.closeMinutes - BOOKING_RULES.openMinutes) / BOOKING_RULES.stepMinutes;
export const TIMELINE_WIDTH = HALF_HOUR_COUNT * COLUMN_WIDTH;

/** Start minute of every half-hour slot: 540, 570, ... 1170 */
export const SLOT_MINUTES = Array.from(
  { length: HALF_HOUR_COUNT },
  (_, index) => BOOKING_RULES.openMinutes + index * BOOKING_RULES.stepMinutes,
);

/** Horizontal offset of a Kyiv minute inside the timeline area */
export function minuteOffset(minute: number): number {
  return ((minute - BOOKING_RULES.openMinutes) / BOOKING_RULES.stepMinutes) * COLUMN_WIDTH;
}

/** Left/width of a booking block, clipped to opening hours; null when fully outside */
export function blockPosition(start: number, end: number): { left: number; width: number } | null {
  const from = Math.max(start, BOOKING_RULES.openMinutes);
  const to = Math.min(end, BOOKING_RULES.closeMinutes);
  if (to <= from) return null;
  return { left: minuteOffset(from), width: minuteOffset(to) - minuteOffset(from) };
}

/** Offset of the "now" line, or null outside 09:00–20:00 */
export function nowLineOffset(now: Date): number | null {
  const minute = kyivMinutes(now);
  if (minute < BOOKING_RULES.openMinutes || minute > BOOKING_RULES.closeMinutes) return null;
  return minuteOffset(minute);
}

/** Bookings that start on a Kyiv day */
export function bookingsForDay(bookings: ScheduleItem[], dateKey: string): ScheduleItem[] {
  return bookings.filter((booking) => kyivDateKey(new Date(booking.startAt)) === dateKey);
}

export function isSlotOccupied(
  bookings: ScheduleItem[],
  roomId: string,
  dateKey: string,
  minute: number,
): boolean {
  const start = kyivToDate(dateKey, minute).getTime();
  const end = kyivToDate(dateKey, minute + BOOKING_RULES.stepMinutes).getTime();
  return bookings.some(
    (booking) =>
      booking.roomId === roomId &&
      new Date(booking.startAt).getTime() < end &&
      new Date(booking.endAt).getTime() > start,
  );
}

/** Kyiv noon of a day: a safe moment to format the calendar day in the Kyiv time zone */
export function kyivNoon(dateKey: string): Date {
  return kyivToDate(dateKey, 12 * 60);
}

/** "2026-12-10" if the value is a real calendar date, otherwise null */
export function validDateKey(value: string | null): string | null {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const date = new Date(`${value}T00:00:00Z`);
  // Rejects overflowing values such as 2026-02-31
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value) ? value : null;
}
