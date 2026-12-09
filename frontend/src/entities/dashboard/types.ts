import type { Booking } from "@/entities/booking/types";

export interface DayLoad {
  /** YYYY-MM-DD */
  date: string;
  bookedHours: number;
  loadPercent: number;
}

export interface Dashboard {
  /** Upcoming and ongoing bookings of the current user */
  activeBookings: { count: number; nextStartAt: string | null };
  hoursThisMonth: { hours: number; previousMonthHours: number; diff: number };
  freeNow: { free: number; total: number };
  /** Monday..Sunday of the current week */
  weeklyLoad: DayLoad[];
  /** Up to 3 nearest bookings */
  upcoming: Booking[];
}
