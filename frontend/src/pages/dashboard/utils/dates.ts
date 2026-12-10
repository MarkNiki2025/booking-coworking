/** "2026-12-07" -> Date at UTC midnight; format it with timeZone "UTC" to keep the same day. */
export function dateOnly(isoDate: string): Date {
  return new Date(`${isoDate}T00:00:00Z`);
}

export function capitalize(text: string): string {
  return text.charAt(0).toLocaleUpperCase() + text.slice(1);
}

function dayKey(date: Date, timeZone: string): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone, year: "numeric", month: "2-digit", day: "2-digit" }).format(date);
}

/** Same calendar day in the given time zone (Kyiv for this app). */
export function isSameDay(a: Date, b: Date, timeZone: string): boolean {
  return dayKey(a, timeZone) === dayKey(b, timeZone);
}

/**
 * Name of the month before `now`, in the form used after a preposition:
 * Ukrainian needs the genitive ("листопада"), which Intl gives only next to a day number.
 */
export function previousMonthName(now: Date, locale: string, timeZone: string): string {
  const [year, month] = dayKey(now, timeZone).split("-").map(Number);
  // Day 15 of the previous month: far from month edges in any time zone
  const previous = new Date(Date.UTC(year, month - 2, 15));
  const parts = new Intl.DateTimeFormat(locale, { day: "numeric", month: "long", timeZone: "UTC" }).formatToParts(previous);
  return parts.find((part) => part.type === "month")?.value ?? "";
}
