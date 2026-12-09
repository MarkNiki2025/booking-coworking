"use client";

import { useTranslations } from "next-intl";
import { Badge } from "@/components/ui/badge";
import { useRoomLabels } from "@/entities/room/hooks/use-room-labels";

/** Small badges with the room's equipment; nothing when the room has none. */
export function EquipmentChips({ equipment, className }: { equipment: string[]; className?: string }) {
  const t = useTranslations("Resources");
  const labels = useRoomLabels();
  if (equipment.length === 0) return null;

  return (
    <ul aria-label={t("equipment")} className={`flex flex-wrap gap-1 ${className ?? ""}`}>
      {equipment.map((key) => (
        <li key={key}>
          <Badge variant="secondary">{labels.equipment(key)}</Badge>
        </li>
      ))}
    </ul>
  );
}
