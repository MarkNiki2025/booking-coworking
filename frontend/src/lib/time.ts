/**
 * Kyiv time and booking rules shared by all pages.
 * The backend validates the same rules; the UI uses them to offer only valid choices.
 */

export const APP_TIME_ZONE = "Europe/Kyiv";

export const BOOKING_RULES = {
  stepMinutes: 30,
  minMinutes: 30,
  maxMinutes: 4 * 60,
  /** Opening hour, Kyiv time */
  openMinutes: 9 * 60,
  /** Closing hour, Kyiv time: a booking must end by then */
  closeMinutes: 20 * 60,
  /** Regular users can cancel at least this long before the start */
  cancelLeadMinutes: 60,
} as const;

const partsFormatter = new Intl.DateTimeFormat("en-CA", {
  timeZone: APP_TIME_ZONE,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

function kyivParts(date: Date) {
  const parts = Object.fromEntries(partsFormatter.formatToParts(date).map((p) => [p.type, p.value]));
  return {
    year: Number(parts.year),
    month: Number(parts.month),
    day: Number(parts.day),
    hour: Number(parts.hour),
    minute: Number(parts.minute),
  };
}

const pad = (n: number) => String(n).padStart(2, "0");

/** Kyiv calendar day of a moment, e.g. "2026-12-10" */
export function kyivDateKey(date: Date): string {
  const p = kyivParts(date);
  return `${p.year}-${pad(p.month)}-${pad(p.day)}`;
}

export function todayKyiv(now: Date = new Date()): string {
  return kyivDateKey(now);
}

/** Minutes since Kyiv midnight of a moment */
export function kyivMinutes(date: Date): number {
  const p = kyivParts(date);
  return p.hour * 60 + p.minute;
}

export function isSameKyivDay(a: Date, b: Date): boolean {
  return kyivDateKey(a) === kyivDateKey(b);
}

/** "2026-12-10" + n days (calendar math, no time zone involved) */
export function addDays(dateKey: string, days: number): string {
  const date = dateOnly(dateKey);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

/** Monday of the week that contains the day */
export function startOfWeek(dateKey: string): string {
  const weekday = (dateOnly(dateKey).getUTCDay() + 6) % 7; // Monday = 0
  return addDays(dateKey, -weekday);
}

/** "2026-12-07" -> Date at UTC midnight; format it with timeZone "UTC" to keep the same day. */
export function dateOnly(dateKey: string): Date {
  return new Date(`${dateKey}T00:00:00Z`);
}

/** Kyiv UTC offset in minutes at a moment (+120 in winter, +180 in summer) */
function kyivOffsetMinutes(date: Date): number {
  const p = kyivParts(date);
  const asUtc = Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute);
  return Math.round((asUtc - date.getTime()) / 60_000);
}

/** Moment of Kyiv local time: day + minutes from midnight */
export function kyivToDate(dateKey: string, minutes: number): Date {
  const [y, m, d] = dateKey.split("-").map(Number);
  const guess = Date.UTC(y, m - 1, d, 0, minutes);
  // The offset depends on the date (DST), so take it at the guessed moment and correct once
  const first = guess - kyivOffsetMinutes(new Date(guess)) * 60_000;
  return new Date(guess - kyivOffsetMinutes(new Date(first)) * 60_000);
}

/** ISO 8601 with the Kyiv offset, as the backend expects: 2026-12-10T14:00:00+02:00 */
export function toKyivIso(dateKey: string, minutes: number): string {
  const offset = kyivOffsetMinutes(kyivToDate(dateKey, minutes));
  const sign = offset >= 0 ? "+" : "-";
  const abs = Math.abs(offset);
  return `${dateKey}T${formatMinutes(minutes)}:00${sign}${pad(Math.floor(abs / 60))}:${pad(abs % 60)}`;
}

/** 870 -> "14:30" */
export function formatMinutes(minutes: number): string {
  return `${pad(Math.floor(minutes / 60))}:${pad(minutes % 60)}`;
}

/** "14:30" -> 870, or null for anything else */
export function parseMinutes(value: string | null | undefined): number | null {
  const match = /^(\d{2}):(\d{2})$/.exec(value ?? "");
  if (!match) return null;
  return Number(match[1]) * 60 + Number(match[2]);
}

/**
 * Start times that can still be booked on a Kyiv day: on the step grid,
 * inside opening hours, leaving room for the shortest booking, and not in the past.
 */
export function startOptions(dateKey: string, now: Date = new Date()): number[] {
  const { openMinutes, closeMinutes, minMinutes, stepMinutes } = BOOKING_RULES;
  const result: number[] = [];
  for (let m = openMinutes; m + minMinutes <= closeMinutes; m += stepMinutes) {
    if (kyivToDate(dateKey, m) > now) result.push(m);
  }
  return result;
}

/** End times allowed for a start: 30 min..4 h later, not after closing */
export function endOptions(start: number): number[] {
  const { minMinutes, maxMinutes, closeMinutes, stepMinutes } = BOOKING_RULES;
  const result: number[] = [];
  for (let m = start + minMinutes; m <= Math.min(start + maxMinutes, closeMinutes); m += stepMinutes) {
    result.push(m);
  }
  return result;
}

/** Regular users may cancel only until 1 hour before the start */
export function canCancelInTime(startAt: Date, now: Date = new Date()): boolean {
  return startAt.getTime() - now.getTime() >= BOOKING_RULES.cancelLeadMinutes * 60_000;
}
