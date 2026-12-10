"use client";

import { X } from "lucide-react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useEquipment } from "@/entities/room/hooks/use-equipment";
import { useRoomLabels } from "@/entities/room/hooks/use-room-labels";

interface EquipmentChipsPickerProps {
  value: string[];
  onChange: (value: string[]) => void;
  legend: string;
  error?: string;
}

/** Chips that toggle equipment on and off; selected ones show a ×. */
export function EquipmentChipsPicker({ value, onChange, legend, error }: EquipmentChipsPickerProps) {
  const tc = useTranslations("Common");
  const labels = useRoomLabels();
  const { data, error: loadError, isLoading, reload } = useEquipment();

  // Keys the room already has stay visible even if the list doesn't know them, so they can be removed
  const keys = [...new Set([...(data ?? []), ...value])];

  function toggle(key: string) {
    onChange(value.includes(key) ? value.filter((item) => item !== key) : [...value, key]);
  }

  return (
    <fieldset className="grid gap-2" aria-describedby={error ? "room-equipment-error" : undefined}>
      <legend className="mb-2 text-sm font-medium">{legend}</legend>
      {loadError && !data ? (
        <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
          {tc("error")}
          <Button type="button" variant="outline" size="sm" onClick={reload} disabled={isLoading}>
            {tc("retry")}
          </Button>
        </div>
      ) : !data && value.length === 0 ? (
        <div className="flex gap-2" aria-hidden>
          <Skeleton className="h-7 w-20" />
          <Skeleton className="h-7 w-16" />
          <Skeleton className="h-7 w-24" />
        </div>
      ) : null}
      {keys.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {keys.map((key) => {
            const selected = value.includes(key);
            return (
              <button
                key={key}
                type="button"
                onClick={() => toggle(key)}
                aria-pressed={selected}
                className={`inline-flex h-7 items-center gap-1 rounded-lg px-2.5 text-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/50 ${
                  selected ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground hover:text-foreground"
                }`}
              >
                {labels.equipment(key)}
                {selected && <X className="size-3.5" aria-hidden />}
              </button>
            );
          })}
        </div>
      )}
      {error && (
        <p id="room-equipment-error" className="text-sm text-destructive">
          {error}
        </p>
      )}
    </fieldset>
  );
}
