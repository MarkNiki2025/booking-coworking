"use client";

import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { useAuthStore } from "@/entities/user/store/store";
import { DashboardSkeleton } from "./components/dashboard-skeleton";
import { StatsRow } from "./components/stats-row";
import { UpcomingBookings } from "./components/upcoming-bookings";
import { WeeklyLoadChart } from "./components/weekly-load-chart";
import { useDashboard } from "./hooks/use-dashboard";

/** Overview: key numbers, weekly load and the nearest bookings. */
export function DashboardPage() {
  const t = useTranslations("Dashboard");
  const tCommon = useTranslations("Common");
  const name = useAuthStore((s) => s.user?.name);
  const { data, error, isLoading, reload } = useDashboard();

  return (
    <div className="grid gap-4">
      <h1 className="text-xl font-semibold">{t("greeting", { name: name ?? "" })}</h1>

      {error ? (
        <div role="alert" className="flex flex-wrap items-center gap-3 rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
          {tCommon("error")}
          <Button variant="outline" size="sm" onClick={reload} disabled={isLoading}>
            {tCommon("retry")}
          </Button>
        </div>
      ) : !data ? (
        <DashboardSkeleton />
      ) : (
        <>
          <StatsRow data={data} />
          <div className="grid gap-4 lg:grid-cols-5">
            <WeeklyLoadChart days={data.weeklyLoad} className="lg:col-span-3" />
            <UpcomingBookings bookings={data.upcoming} className="lg:col-span-2" />
          </div>
        </>
      )}
    </div>
  );
}
