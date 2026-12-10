// Booking rules are defined in Kyiv local time, while the database stores UTC.
// These helpers convert between the two using the built-in Intl API,
// so daylight saving time (UTC+2 in winter, UTC+3 in summer) is handled.

export const KYIV_TZ = 'Europe/Kyiv';

const formatter = new Intl.DateTimeFormat('en-CA', {
  timeZone: KYIV_TZ,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  hourCycle: 'h23',
});

export interface KyivParts {
  /** Local date, `YYYY-MM-DD` */
  date: string;
  /** Minutes since local midnight, 0..1439 */
  minutesOfDay: number;
}

function rawParts(instant: Date) {
  const parts = Object.fromEntries(
    formatter.formatToParts(instant).map((p) => [p.type, p.value]),
  );
  return {
    year: Number(parts.year),
    month: Number(parts.month),
    day: Number(parts.day),
    hour: Number(parts.hour),
    minute: Number(parts.minute),
    second: Number(parts.second),
  };
}

export function toKyiv(instant: Date): KyivParts {
  const p = rawParts(instant);
  const date = `${p.year}-${String(p.month).padStart(2, '0')}-${String(p.day).padStart(2, '0')}`;
  return { date, minutesOfDay: p.hour * 60 + p.minute };
}

/** Kyiv UTC offset in ms at the given instant (e.g. +2h in winter). */
function offsetMs(instant: Date): number {
  const p = rawParts(instant);
  const asUtc = Date.UTC(
    p.year,
    p.month - 1,
    p.day,
    p.hour,
    p.minute,
    p.second,
  );
  return asUtc - Math.floor(instant.getTime() / 1000) * 1000;
}

/** UTC instant of a Kyiv local date + time, e.g. ('2026-12-10', 9 * 60) → 07:00Z. */
export function kyivToUtc(date: string, minutesOfDay: number): Date {
  const [y, m, d] = date.split('-').map(Number);
  const naive = Date.UTC(y, m - 1, d, 0, minutesOfDay);
  // First guess with the offset at that moment, then correct once around DST switches
  let result = naive - offsetMs(new Date(naive));
  const corrected = naive - offsetMs(new Date(result));
  if (corrected !== result) result = corrected;
  return new Date(result);
}

/** Calendar arithmetic on `YYYY-MM-DD` strings. */
export function addDays(date: string, days: number): string {
  const [y, m, d] = date.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d + days)).toISOString().slice(0, 10);
}
