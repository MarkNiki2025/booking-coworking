import { endOptions } from "@/lib/time";

/** Keeps the previous end if it still fits the new start, else start + 1 h, else the first allowed end */
export function pickEnd(start: number, previousEnd?: number): number {
  const ends = endOptions(start);
  if (previousEnd !== undefined && ends.includes(previousEnd)) return previousEnd;
  if (ends.includes(start + 60)) return start + 60;
  return ends[0] ?? start + 30;
}

/** Wanted start if it can still be booked, otherwise the first allowed one */
export function pickStart(options: number[], wanted: number | null | undefined): number | null {
  if (wanted !== null && wanted !== undefined && options.includes(wanted)) return wanted;
  return options[0] ?? null;
}
