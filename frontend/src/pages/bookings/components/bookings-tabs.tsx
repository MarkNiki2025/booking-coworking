"use client";

import type { ReactNode } from "react";
import { useTranslations } from "next-intl";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { BookingTab } from "@/entities/booking/types";
import { BOOKING_TABS } from "../hooks/use-bookings-params";

interface BookingsTabsProps {
  tab: BookingTab;
  /** Unknown until the first response arrives */
  counts?: Record<BookingTab, number>;
  onTabChange: (tab: unknown) => void;
  /** Content of the active tab */
  children: ReactNode;
}

/** "Upcoming (2) · Past (5) · Cancelled (1)"; only the active panel is rendered. */
export function BookingsTabs({ tab, counts, onTabChange, children }: BookingsTabsProps) {
  const t = useTranslations("Bookings");
  const labels: Record<BookingTab, string> = {
    upcoming: t("tabs.upcoming"),
    past: t("tabs.past"),
    cancelled: t("tabs.cancelled"),
  };

  return (
    <Tabs value={tab} onValueChange={(value) => onTabChange(value)} className="gap-4">
      <TabsList aria-label={t("tabs.label")} className="w-full overflow-x-auto sm:w-fit">
        {BOOKING_TABS.map((value) => (
          <TabsTrigger key={value} value={value} className="px-3">
            {labels[value]}
            {counts && <span className="tabular-nums">({counts[value]})</span>}
          </TabsTrigger>
        ))}
      </TabsList>
      <TabsContent value={tab}>{children}</TabsContent>
    </Tabs>
  );
}
