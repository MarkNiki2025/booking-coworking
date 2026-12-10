"use client";

import { ChevronDown } from "lucide-react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Popover, PopoverContent, PopoverTitle, PopoverTrigger } from "@/components/ui/popover";
import { Skeleton } from "@/components/ui/skeleton";
import { useEquipment } from "@/entities/room/hooks/use-equipment";
import { useRoomLabels } from "@/entities/room/hooks/use-room-labels";

interface EquipmentFilterProps {
  value: string[];
  onChange: (value: string[]) => void;
}

/** "Equipment (2)" popover with a checkbox per equipment key; rooms must have all checked. */
export function EquipmentFilter({ value, onChange }: EquipmentFilterProps) {
  const t = useTranslations("Resources");
  const tCommon = useTranslations("Common");
  const labels = useRoomLabels();
  const { data: options, error, isLoading, reload } = useEquipment();

  function toggle(key: string, checked: boolean) {
    const next = checked ? [...value, key] : value.filter((item) => item !== key);
    // Keep the order of the equipment list, so the URL doesn't depend on click order
    const order = options ?? [];
    onChange([...new Set(next)].sort((a, b) => order.indexOf(a) - order.indexOf(b)));
  }

  return (
    <Popover>
      <PopoverTrigger render={<Button variant="outline" className="h-8 font-normal" />}>
        {value.length > 0 ? t("equipmentCount", { count: value.length }) : t("equipment")}
        <ChevronDown aria-hidden className="text-muted-foreground" />
      </PopoverTrigger>
      <PopoverContent align="end" className="w-60">
        <div className="flex items-center justify-between gap-2">
          <PopoverTitle>{t("equipment")}</PopoverTitle>
          {value.length > 0 && (
            <Button variant="ghost" size="xs" onClick={() => onChange([])}>
              {t("clearEquipment")}
            </Button>
          )}
        </div>

        {error ? (
          <div role="alert" className="grid justify-items-start gap-2">
            <p className="text-sm text-muted-foreground">{t("equipmentError")}</p>
            <Button variant="outline" size="sm" onClick={reload} disabled={isLoading}>
              {tCommon("retry")}
            </Button>
          </div>
        ) : !options ? (
          <div aria-hidden className="grid gap-2.5">
            {[0, 1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-5 w-32" />
            ))}
          </div>
        ) : options.length === 0 ? (
          <p className="text-sm text-muted-foreground">{t("equipmentEmpty")}</p>
        ) : (
          <ul className="grid gap-1">
            {options.map((key) => (
              <li key={key}>
                <label className="flex cursor-pointer items-center gap-2.5 rounded-md px-1.5 py-1.5 hover:bg-muted">
                  <Checkbox
                    checked={value.includes(key)}
                    onCheckedChange={(checked) => toggle(key, checked)}
                  />
                  <span>{labels.equipment(key)}</span>
                </label>
              </li>
            ))}
          </ul>
        )}
      </PopoverContent>
    </Popover>
  );
}
