"use client";

import { useEffect, useState } from "react";

/**
 * Current time that re-renders on each minute boundary, so time-based states
 * ("in progress", "too late to cancel") change without a reload.
 */
export function useNow(intervalMs = 60_000): Date {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    // Bookings start on whole minutes, so ticking on the boundary keeps the UI exact
    const schedule = () => {
      timer = setTimeout(() => {
        setNow(new Date());
        schedule();
      }, intervalMs - (Date.now() % intervalMs));
    };
    schedule();
    return () => clearTimeout(timer);
  }, [intervalMs]);

  return now;
}
