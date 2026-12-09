"use client";

import { useLocale, useTranslations } from "next-intl";
import { Card } from "@/components/ui/card";
import { useRoomLabels } from "@/entities/room/hooks/use-room-labels";
import { roomName } from "@/entities/room/room-name";
import type { Room } from "@/entities/room/types";
import { BookLink } from "./book-link";
import { EquipmentChips } from "./equipment-chips";

/** Catalog card: cover, name, seats and type, equipment, "Book". */
export function RoomCard({ room }: { room: Room }) {
  const t = useTranslations("Resources");
  const locale = useLocale();
  const labels = useRoomLabels();
  const name = roomName(room, locale);

  return (
    <Card className="h-full gap-3 px-4">
      {/* Decorative cover; translucent stops keep it soft on the dark background too */}
      <div
        aria-hidden
        className="h-20 rounded-lg bg-linear-to-br from-indigo-200 to-cyan-200 dark:from-indigo-500/30 dark:to-cyan-500/25"
      />
      <div className="grid gap-0.5">
        <h2 className="truncate text-base font-semibold">{name}</h2>
        <p className="text-sm text-muted-foreground">
          {t("seats", { count: room.capacity })} · {labels.type(room.type)}
        </p>
      </div>
      <EquipmentChips equipment={room.equipment} />
      {/* mt-auto keeps the buttons on one line across a grid row */}
      <BookLink roomId={room.id} roomName={name} className="mt-auto self-start" />
    </Card>
  );
}
