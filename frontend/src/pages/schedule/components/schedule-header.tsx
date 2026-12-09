"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useFormatter, useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";
import { addDays, startOfWeek } from "@/lib/time";
import type { ScheduleView } from "../hooks/use-schedule-params";
import { kyivNoon } from "../utils/timeline";

interface ScheduleHeaderProps {
  date: string;
  today: string;
  view: ScheduleView;
  onStep: (direction: -1 | 1) => void;
  onToday: () => void;
  onViewChange: (view: ScheduleView) => void;
}

export function ScheduleHeader({ date, today, view, onStep, onToday, onViewChange }: ScheduleHeaderProps) {
  const t = useTranslations("Schedule");
  const format = useFormatter();

  const weekStart = startOfWeek(date);
  const label =
    view === "week"
      ? format.dateTimeRange(kyivNoon(weekStart), kyivNoon(addDays(weekStart, 6)), {
          day: "numeric",
          month: "long",
        })
      : format.dateTime(kyivNoon(date), { weekday: "long", day: "numeric", month: "long" });

  const showsToday = view === "week" ? weekStart === startOfWeek(today) : date === today;

  return (
    <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
      <h1 className="text-xl font-semibold">{t("title")}</h1>
      <div className="flex flex-wrap items-center gap-2">
        <div className="flex items-center rounded-lg border border-input bg-background">
          <Button variant="ghost" size="icon-sm" onClick={() => onStep(-1)} aria-label={t("previous")}>
            <ChevronLeft />
          </Button>
          <span className="min-w-44 px-2 text-center text-sm font-medium first-letter:uppercase" aria-live="polite">
            {label}
          </span>
          <Button variant="ghost" size="icon-sm" onClick={() => onStep(1)} aria-label={t("next")}>
            <ChevronRight />
          </Button>
        </div>
        <Button variant="outline" size="sm" className="h-9" onClick={onToday} disabled={showsToday}>
          {t("today")}
        </Button>
        <div role="group" aria-label={t("viewMode")} className="flex rounded-lg border border-input bg-background p-0.5">
          <Button
            variant={view === "day" ? "secondary" : "ghost"}
            size="sm"
            onClick={() => onViewChange("day")}
            aria-pressed={view === "day"}
          >
            {t("day")}
          </Button>
          <span className="my-1 w-px bg-border" aria-hidden />
          <Button
            variant={view === "week" ? "secondary" : "ghost"}
            size="sm"
            onClick={() => onViewChange("week")}
            aria-pressed={view === "week"}
          >
            {t("week")}
          </Button>
        </div>
      </div>
    </div>
  );
}
