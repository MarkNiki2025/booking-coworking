"use client";

import { useTranslations } from "next-intl";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAdminParams, type AdminTab } from "../hooks/use-admin-params";
import { BookingsPanel } from "./bookings-panel";
import { RoomsPanel } from "./rooms-panel";

export function AdminTabs() {
  const t = useTranslations("Admin");
  const params = useAdminParams();

  return (
    <Tabs value={params.tab} onValueChange={(value) => params.setTab(value as AdminTab)}>
      <TabsList aria-label={t("heading")}>
        <TabsTrigger value="rooms">{t("tabRooms")}</TabsTrigger>
        <TabsTrigger value="bookings">{t("tabBookings")}</TabsTrigger>
      </TabsList>
      {/* Only the active panel is mounted, so only its data is loaded */}
      <TabsContent value="rooms" className="pt-2">
        <RoomsPanel params={params} />
      </TabsContent>
      <TabsContent value="bookings" className="pt-2">
        <BookingsPanel params={params} />
      </TabsContent>
    </Tabs>
  );
}
