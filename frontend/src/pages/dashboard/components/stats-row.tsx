"use client";

import { useFormatter, useLocale, useNow, useTimeZone, useTranslations } from "next-intl";
import type { UserDashboard } from "@/entities/user/types";
import { isSameDay, previousMonthName } from "../utils/dates";
import { StatCard } from "./stat-card";

const TIME = { hour: "2-digit", minute: "2-digit" } as const;
const DAY_MONTH = { day: "2-digit", month: "2-digit" } as const;

export function StatsRow({ data }: { data: UserDashboard }) {
  const t = useTranslations("Dashboard");
  const format = useFormatter();
  const locale = useLocale();
  const timeZone = useTimeZone() ?? "Europe/Kyiv";
  const now = useNow();

  const { activeBookings, hoursThisMonth, freeNow } = data;

  function nextBookingHint(): string {
    if (!activeBookings.nextStartAt) return t("nextNone");
    const start = new Date(activeBookings.nextStartAt);
    const time = format.dateTime(start, TIME);
    return isSameDay(start, now, timeZone)
      ? t("nextToday", { time })
      : t("nextOn", { date: format.dateTime(start, DAY_MONTH), time });
  }

  return (
    <div className="grid gap-4 sm:grid-cols-3">
      <StatCard
        label={t("activeBookings")}
        value={format.number(activeBookings.count)}
        hint={nextBookingHint()}
      />
      <StatCard
        label={t("hoursThisMonth")}
        value={format.number(hoursThisMonth.hours, { maximumFractionDigits: 1 })}
        hint={t("hoursDiff", {
          diff: format.number(hoursThisMonth.diff, { signDisplay: "exceptZero", maximumFractionDigits: 1 }),
          month: previousMonthName(now, locale, timeZone),
        })}
      />
      <StatCard
        label={t("freeNow")}
        value={`${format.number(freeNow.free)} / ${format.number(freeNow.total)}`}
        hint={t("freeNowHint")}
      />
    </div>
  );
}
