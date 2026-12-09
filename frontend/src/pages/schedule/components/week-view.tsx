"use client";

import { useId, useState } from "react";
import { ChevronDown } from "lucide-react";
import { useFormatter, useTranslations } from "next-intl";

import type { Schedule, ScheduleItem } from "@/entities/booking/types";
import { addDays, todayKyiv } from "@/lib/time";
import { bookingsForDay, kyivNoon } from "../utils/timeline";
import { DayTimeline } from "./day-timeline";

interface WeekViewProps {
  weekStart: string;
  rooms: Schedule["rooms"];
  bookings: ScheduleItem[];
  now: Date;
  isAdmin: boolean;
  onSelect: (roomId: string, dateKey: string, minute: number) => void;
  onCancel: (item: ScheduleItem) => void;
}

/** Seven day timelines under collapsible headers; past days start collapsed. */
export function WeekView({ weekStart, rooms, bookings, now, isAdmin, onSelect, onCancel }: WeekViewProps) {
  const today = todayKyiv(now);
  // Only the user's own toggles are stored, so defaults follow the clock (e.g. after midnight)
  const [toggled, setToggled] = useState<Record<string, boolean>>({});
  const days = Array.from({ length: 7 }, (_, index) => addDays(weekStart, index));

  return (
    <div className="flex flex-col gap-3">
      {days.map((dateKey) => (
        <WeekDay
          key={dateKey}
          dateKey={dateKey}
          isToday={dateKey === today}
          open={toggled[dateKey] ?? dateKey >= today}
          onToggle={(open) => setToggled((prev) => ({ ...prev, [dateKey]: open }))}
          rooms={rooms}
          bookings={bookingsForDay(bookings, dateKey)}
          now={now}
          isAdmin={isAdmin}
          onSelect={(roomId, minute) => onSelect(roomId, dateKey, minute)}
          onCancel={onCancel}
        />
      ))}
    </div>
  );
}

interface WeekDayProps {
  dateKey: string;
  isToday: boolean;
  open: boolean;
  onToggle: (open: boolean) => void;
  rooms: Schedule["rooms"];
  bookings: ScheduleItem[];
  now: Date;
  isAdmin: boolean;
  onSelect: (roomId: string, minute: number) => void;
  onCancel: (item: ScheduleItem) => void;
}

function WeekDay({ dateKey, isToday, open, onToggle, rooms, bookings, now, isAdmin, onSelect, onCancel }: WeekDayProps) {
  const t = useTranslations("Schedule");
  const format = useFormatter();
  const panelId = useId();

  return (
    <section>
      <h2>
        <button
          type="button"
          aria-expanded={open}
          aria-controls={panelId}
          onClick={() => onToggle(!open)}
          className="flex w-full items-center gap-2 rounded-lg px-2 py-2 text-left outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          <ChevronDown
            aria-hidden
            className={`size-4 shrink-0 text-muted-foreground transition-transform ${open ? "" : "-rotate-90"}`}
          />
          <span className="font-semibold first-letter:uppercase">
            {format.dateTime(kyivNoon(dateKey), { weekday: "long", day: "numeric", month: "long" })}
          </span>
          {isToday && (
            <span className="rounded-md bg-primary/10 px-1.5 py-0.5 text-xs font-medium text-primary">
              {t("today")}
            </span>
          )}
          <span className="ml-auto text-xs text-muted-foreground">
            {t("bookingsCount", { count: bookings.length })}
          </span>
        </button>
      </h2>
      {open && (
        <div id={panelId} className="mt-1">
          <DayTimeline
            rooms={rooms}
            bookings={bookings}
            dateKey={dateKey}
            now={now}
            isAdmin={isAdmin}
            onSelect={onSelect}
            onCancel={onCancel}
          />
        </div>
      )}
    </section>
  );
}
