"use client";

import { useTranslations } from "next-intl";
import type { RoomType } from "../types";

/** Translated room type and equipment names; unknown equipment keys are shown as is. */
export function useRoomLabels() {
  const tType = useTranslations("RoomType");
  const tEquipment = useTranslations("Equipment");

  return {
    type: (type: RoomType) => tType(type),
    equipment: (key: string) =>
      tEquipment.has(key as never) ? tEquipment(key as never) : key,
  };
}
