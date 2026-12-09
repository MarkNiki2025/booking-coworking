import type { Booking } from "@/entities/booking/types";
import { canCancelInTime } from "@/lib/time";

type BookingTimes = Pick<Booking, "startAt" | "endAt">;

/** start <= now < end */
export function isInProgress(booking: BookingTimes, now: Date): boolean {
  const time = now.getTime();
  return new Date(booking.startAt).getTime() <= time && time < new Date(booking.endAt).getTime();
}

/** Mirrors the backend: users until 1 h before the start, admins until the booking has ended. */
export function canCancelBooking(booking: BookingTimes, now: Date, isAdmin: boolean): boolean {
  if (isAdmin) return new Date(booking.endAt).getTime() > now.getTime();
  return canCancelInTime(new Date(booking.startAt), now);
}
