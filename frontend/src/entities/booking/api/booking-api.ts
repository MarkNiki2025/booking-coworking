import { api } from "@/lib/api/client";
import type { Paginated } from "@/lib/api/types";
import type {
  AllBookingsQuery,
  Booking,
  CreateBookingInput,
  MyBookings,
  MyBookingsQuery,
  Schedule,
  ScheduleQuery,
} from "../types";

export const bookingApi = {
  /** 409 BOOKING_CONFLICT comes with `suggestions` (nearest free slots) on the ApiError */
  create: (input: CreateBookingInput) =>
    api<Booking>("/bookings", { method: "POST", body: input }),
  cancel: (id: string) => api<Booking>(`/bookings/${id}/cancel`, { method: "POST" }),
  my: (query: MyBookingsQuery = {}, signal?: AbortSignal) =>
    api<MyBookings>("/bookings/my", { query, signal }),
  /** Admin only */
  all: (query: AllBookingsQuery = {}, signal?: AbortSignal) =>
    api<Paginated<Booking>>("/bookings", { query, signal }),
  schedule: (query: ScheduleQuery, signal?: AbortSignal) =>
    api<Schedule>("/bookings/schedule", { query, signal }),
};
