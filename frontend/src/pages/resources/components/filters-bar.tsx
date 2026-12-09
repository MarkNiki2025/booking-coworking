"use client";

import { Search, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useRoomLabels } from "@/entities/room/hooks/use-room-labels";
import type { ResourceFilters, ResourceFiltersUpdate } from "../hooks/use-resource-filters";
import { useSearchInput } from "../hooks/use-search-input";
import { CAPACITY_OPTIONS, parseRoomType, ROOM_TYPES } from "../utils/filters";
import { EquipmentFilter } from "./equipment-filter";

// Select needs a real value for "no filter"
const ALL = "all";

interface FiltersBarProps {
  filters: ResourceFilters;
  hasFilters: boolean;
  onChange: (update: ResourceFiltersUpdate) => void;
  onReset: () => void;
}

/** Search, type, seats and equipment filters; all of them live in the URL. */
export function FiltersBar({ filters, hasFilters, onChange, onReset }: FiltersBarProps) {
  const t = useTranslations("Resources");
  const labels = useRoomLabels();
  const { input, setInput } = useSearchInput(filters.search, (search) => onChange({ search }));

  // Trigger texts carry the filter name ("Type: Desk"), so the trigger needs no extra label;
  // the list itself shows just the options
  const typeItems = [
    { value: ALL, label: t("typeAny") },
    ...ROOM_TYPES.map((type) => ({ value: type, label: t("typeValue", { type: labels.type(type) }) })),
  ];
  const capacityItems = [
    { value: ALL, label: t("seatsAny") },
    ...CAPACITY_OPTIONS.map((count) => ({ value: String(count), label: t("seatsValue", { count }) })),
  ];

  return (
    <div role="search" aria-label={t("filtersLabel")} className="flex flex-wrap items-center gap-2">
      <div className="relative w-full sm:w-auto sm:min-w-56 sm:flex-1">
        <Search
          aria-hidden
          className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground"
        />
        <Input
          type="search"
          value={input}
          onChange={(event) => setInput(event.target.value)}
          placeholder={t("searchPlaceholder")}
          aria-label={t("searchLabel")}
          maxLength={100}
          className="pl-8"
        />
      </div>

      <Select
        items={typeItems}
        value={filters.type ?? ALL}
        onValueChange={(value: string | null) => onChange({ type: parseRoomType(value) })}
      >
        <SelectTrigger>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value={ALL}>{t("typeAllOption")}</SelectItem>
          {ROOM_TYPES.map((type) => (
            <SelectItem key={type} value={type}>
              {labels.type(type)}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Select
        items={capacityItems}
        value={filters.minCapacity ? String(filters.minCapacity) : ALL}
        onValueChange={(value: string | null) => {
          const count = Number(value);
          onChange({ minCapacity: Number.isInteger(count) && count > 0 ? count : undefined });
        }}
      >
        <SelectTrigger>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value={ALL}>{t("seatsAnyOption")}</SelectItem>
          {CAPACITY_OPTIONS.map((count) => (
            <SelectItem key={count} value={String(count)}>
              {t("seatsOption", { count })}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <EquipmentFilter value={filters.equipment} onChange={(equipment) => onChange({ equipment })} />

      {hasFilters && (
        <Button variant="ghost" size="sm" onClick={onReset} className="text-muted-foreground">
          <X aria-hidden />
          {t("resetFilters")}
        </Button>
      )}
    </div>
  );
}
