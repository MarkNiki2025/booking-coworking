import type { Booking } from "@/entities/booking/types";

export type BookingDisplayStatus = "active" | "cancelled" | "finished";

/** The API only knows ACTIVE / CANCELLED; an active booking that has ended is shown as finished. */
export function bookingDisplayStatus(booking: Booking, now: Date): BookingDisplayStatus {
  if (booking.status === "CANCELLED") return "cancelled";
  return new Date(booking.endAt) <= now ? "finished" : "active";
}
