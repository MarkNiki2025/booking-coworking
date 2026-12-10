import type { Booking } from "@/entities/booking/types";

export type Role = "USER" | "ADMIN";

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
}

export interface LoginInput {
  email: string;
  password: string;
}

export interface RegisterInput extends LoginInput {
  name: string;
}

/** One day of the weekly load chart */
export interface DayLoad {
  /** YYYY-MM-DD */
  date: string;
  bookedHours: number;
  loadPercent: number;
}

/** GET /dashboard: numbers for the signed-in user */
export interface UserDashboard {
  /** Upcoming and ongoing bookings of the current user */
  activeBookings: { count: number; nextStartAt: string | null };
  hoursThisMonth: { hours: number; previousMonthHours: number; diff: number };
  freeNow: { free: number; total: number };
  /** Monday..Sunday of the current week */
  weeklyLoad: DayLoad[];
  /** Up to 3 nearest bookings */
  upcoming: Booking[];
}
