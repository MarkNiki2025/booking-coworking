import type { Paginated, PaginationQuery } from "@/lib/api/types";
import type { Room } from "@/entities/room/types";

export type BookingStatus = "ACTIVE" | "CANCELLED";
export type BookingTab = "upcoming" | "past" | "cancelled";

export interface Booking {
  id: string;
  roomId: string;
  userId: string;
  /** ISO date-time (UTC) */
  startAt: string;
  endAt: string;
  status: BookingStatus;
  cancelledAt: string | null;
  createdAt: string;
  room: Pick<Room, "id" | "nameUk" | "nameEn">;
  /** Admin lists only */
  user?: { id: string; name: string; email: string };
}

export interface CreateBookingInput {
  roomId: string;
  /** ISO 8601 with offset, e.g. 2026-12-10T14:00:00+02:00 */
  startAt: string;
  endAt: string;
}

export type MyBookingsQuery = PaginationQuery & { tab?: BookingTab };

export type MyBookings = Paginated<Booking> & {
  /** Numbers for the tab labels, e.g. "Upcoming (2)" */
  counts: Record<BookingTab, number>;
};

/** Admin list of everyone's bookings */
export type AllBookingsQuery = PaginationQuery & {
  tab?: BookingTab;
  roomId?: string;
  userId?: string;
};

export type ScheduleQuery = {
  /** Kyiv local date, YYYY-MM-DD */
  date: string;
  /** 1 = day view, 7 = week view */
  days?: 1 | 7;
};

/** One block on the timeline; other people's bookings carry no personal data for users */
export interface ScheduleItem {
  id: string;
  roomId: string;
  startAt: string;
  endAt: string;
  isMine: boolean;
  /** Admins only */
  userName?: string;
}

export interface Schedule {
  from: string;
  to: string;
  rooms: Pick<Room, "id" | "nameUk" | "nameEn" | "type" | "capacity">[];
  bookings: ScheduleItem[];
}
