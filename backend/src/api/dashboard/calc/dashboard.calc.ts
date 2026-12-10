import {
  CLOSING_MINUTES,
  OPENING_MINUTES,
} from '../../bookings/rules/booking-rules.js';
import { addDays, kyivToUtc } from '../../../common/utils/time/kyiv-time.js';

export interface Interval {
  startAt: Date;
  endAt: Date;
}

export interface DayLoad {
  /** Kyiv local date, YYYY-MM-DD */
  date: string;
  bookedHours: number;
  /** Booked share of all active rooms' working hours that day, 0..100 */
  loadPercent: number;
}

const HOUR_MS = 60 * 60 * 1000;
const WORKING_HOURS_PER_DAY = (CLOSING_MINUTES - OPENING_MINUTES) / 60;

const round1 = (value: number) => Math.round(value * 10) / 10;

/** Total hours of the intervals that fall inside [from, to). */
export function hoursWithin(
  intervals: Interval[],
  from: Date,
  to: Date,
): number {
  const ms = intervals.reduce((sum, { startAt, endAt }) => {
    const start = Math.max(startAt.getTime(), from.getTime());
    const end = Math.min(endAt.getTime(), to.getTime());
    return sum + Math.max(0, end - start);
  }, 0);
  return round1(ms / HOUR_MS);
}

/** Load per day for `days` consecutive Kyiv dates starting at `firstDay`. */
export function dailyLoad(
  intervals: Interval[],
  firstDay: string,
  days: number,
  roomCount: number,
): DayLoad[] {
  return Array.from({ length: days }, (_, i) => {
    const date = addDays(firstDay, i);
    const bookedHours = hoursWithin(
      intervals,
      kyivToUtc(date, OPENING_MINUTES),
      kyivToUtc(date, CLOSING_MINUTES),
    );
    const capacity = roomCount * WORKING_HOURS_PER_DAY;
    const loadPercent =
      capacity > 0 ? Math.round((bookedHours / capacity) * 100) : 0;
    return { date, bookedHours, loadPercent };
  });
}

/** Monday of the week that contains `date` (YYYY-MM-DD). */
export function mondayOf(date: string): string {
  const weekday = new Date(`${date}T00:00:00Z`).getUTCDay(); // 0 = Sunday
  return addDays(date, -((weekday + 6) % 7));
}

/** First day of the month `offset` months away from the month of `date`. */
export function monthStart(date: string, offset = 0): string {
  const [y, m] = date.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1 + offset, 1)).toISOString().slice(0, 10);
}
