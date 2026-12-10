"use client";

import { useFormatter, useTranslations } from "next-intl";
import { Card } from "@/components/ui/card";
import type { DayLoad } from "@/entities/user/types";
import { capitalize, dateOnly } from "../utils/dates";

interface WeeklyLoadChartProps {
  days: DayLoad[];
  className?: string;
}

/** Bars for Monday..Sunday: height is the share of bookable hours that are booked. */
export function WeeklyLoadChart({ days, className }: WeeklyLoadChartProps) {
  const t = useTranslations("Dashboard");
  const format = useFormatter();

  return (
    <Card className={`px-4 ${className ?? ""}`}>
      <h2 className="text-base font-semibold">{t("weeklyLoad")}</h2>

      {/* Each bar is focusable and labelled, so the chart is also readable as a list */}
      <ul className="flex h-44 items-end gap-2 pt-6" aria-label={t("weeklyLoad")}>
        {days.map((day, index) => {
          const date = dateOnly(day.date);
          const weekday = capitalize(format.dateTime(date, { weekday: "short", timeZone: "UTC" }));
          const percent = Math.min(Math.max(day.loadPercent, 0), 100);
          const details = t("dayLoad", {
            date: format.dateTime(date, { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" }),
            percent: format.number(percent / 100, { style: "percent" }),
            hours: format.number(day.bookedHours, { maximumFractionDigits: 1 }),
          });

          // Edge bars anchor the tooltip to their own edge, so it stays inside the card
          const tooltipPosition =
            index < 2 ? "left-0" : index >= days.length - 2 ? "right-0" : "left-1/2 -translate-x-1/2";

          return (
            <li
              key={day.date}
              tabIndex={0}
              aria-label={details}
              className="group relative flex h-full flex-1 flex-col items-center justify-end gap-2 rounded-md outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {/* Tooltip on hover / keyboard focus */}
              <span
                aria-hidden
                className={`pointer-events-none absolute bottom-full z-10 mb-1 hidden w-max max-w-48 rounded-md bg-popover px-2 py-1 text-center text-xs text-popover-foreground shadow-md ring-1 ring-foreground/10 group-hover:block group-focus-visible:block ${tooltipPosition}`}
              >
                {details}
              </span>
              <span className="flex w-full flex-1 items-end">
                <span
                  aria-hidden
                  className="w-full rounded-t-[4px] bg-sidebar-primary transition-opacity group-hover:opacity-85"
                  // At least a thin line, so an empty day is still visible on the baseline
                  style={{ height: `max(${percent}%, 2px)` }}
                />
              </span>
              <span aria-hidden className="text-xs text-muted-foreground">
                {weekday}
              </span>
            </li>
          );
        })}
      </ul>
    </Card>
  );
}
