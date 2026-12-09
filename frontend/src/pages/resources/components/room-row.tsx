"use client";

import { useLocale, useTranslations } from "next-intl";
import { useRoomLabels } from "@/entities/room/hooks/use-room-labels";
import { roomName } from "@/entities/room/room-name";
import type { Room } from "@/entities/room/types";
import { BookLink } from "./book-link";
import { EquipmentChips } from "./equipment-chips";

/** One compact line of the list view; wraps onto several lines on narrow screens. */
export function RoomRow({ room }: { room: Room }) {
  const t = useTranslations("Resources");
  const locale = useLocale();
  const labels = useRoomLabels();
  const name = roomName(room, locale);

  return (
    <li className="flex flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3">
      <div className="grid min-w-40 flex-1 gap-0.5 sm:flex-none sm:basis-56">
        <h2 className="truncate text-sm font-semibold">{name}</h2>
        <p className="text-sm text-muted-foreground">
          {labels.type(room.type)} · {t("seats", { count: room.capacity })}
        </p>
      </div>
      <EquipmentChips equipment={room.equipment} className="flex-1" />
      <BookLink roomId={room.id} roomName={name} className="ml-auto" />
    </li>
  );
}
