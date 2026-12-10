import { ErrorCode } from '../../../common/api/api-error.js';
import { toKyiv } from '../../../common/utils/time/kyiv-time.js';

export const BOOKING_STEP_MINUTES = 30;
export const MIN_DURATION_MINUTES = 30;
export const MAX_DURATION_MINUTES = 4 * 60;
/** Working hours in Kyiv local time, as minutes since midnight */
export const OPENING_MINUTES = 9 * 60;
export const CLOSING_MINUTES = 20 * 60;
/** A user may cancel no later than this before the start */
export const CANCEL_DEADLINE_MS = 60 * 60 * 1000;

const MINUTE_MS = 60 * 1000;

export type BookingRuleError =
  | typeof ErrorCode.BOOKING_IN_PAST
  | typeof ErrorCode.BOOKING_INVALID_STEP
  | typeof ErrorCode.BOOKING_INVALID_DURATION
  | typeof ErrorCode.BOOKING_OUTSIDE_HOURS;

/**
 * Checks the time rules of a booking (not conflicts with other bookings).
 * Returns the first broken rule or null.
 */
export function checkBookingTime(
  start: Date,
  end: Date,
  now: Date,
): BookingRuleError | null {
  if (start.getTime() <= now.getTime()) return ErrorCode.BOOKING_IN_PAST;

  // Kyiv offset is a whole number of hours, so a 30-minute grid in UTC
  // is the same grid in local time
  const stepMs = BOOKING_STEP_MINUTES * MINUTE_MS;
  if (start.getTime() % stepMs !== 0 || end.getTime() % stepMs !== 0) {
    return ErrorCode.BOOKING_INVALID_STEP;
  }

  const minutes = (end.getTime() - start.getTime()) / MINUTE_MS;
  if (minutes < MIN_DURATION_MINUTES || minutes > MAX_DURATION_MINUTES) {
    return ErrorCode.BOOKING_INVALID_DURATION;
  }

  const localStart = toKyiv(start);
  const localEnd = toKyiv(end);
  if (
    localStart.date !== localEnd.date ||
    localStart.minutesOfDay < OPENING_MINUTES ||
    localEnd.minutesOfDay > CLOSING_MINUTES
  ) {
    return ErrorCode.BOOKING_OUTSIDE_HOURS;
  }

  return null;
}

/** Half-open intervals: 10:00–11:00 and 11:00–12:00 do NOT overlap. */
export function overlaps(
  aStart: Date,
  aEnd: Date,
  bStart: Date,
  bEnd: Date,
): boolean {
  return aStart < bEnd && aEnd > bStart;
}
