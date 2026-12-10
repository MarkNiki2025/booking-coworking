"use client";

import { useCallback, useMemo } from "react";
import type { RoomType } from "@/entities/room/types";
import { intParam, useQueryParams } from "@/lib/hooks/use-query-params";
import { parseList, parseRoomType, parseView, type ResourcesView } from "../utils/filters";

export interface ResourceFilters {
  search: string;
  type: RoomType | undefined;
  minCapacity: number | undefined;
  equipment: string[];
}

export type ResourceFiltersUpdate = Partial<ResourceFilters>;

/** Catalog state kept in the URL: filters, page and view mode. */
export function useResourceFilters() {
  const { get, set } = useQueryParams();

  const search = get("search") ?? "";
  const type = parseRoomType(get("type"));
  const minCapacityRaw = intParam(get("minCapacity"), 0);
  const minCapacity = minCapacityRaw > 0 ? minCapacityRaw : undefined;
  const equipmentRaw = get("equipment");
  // Stable array identity, so effects and memoized children don't rerun on every render
  const equipment = useMemo(() => parseList(equipmentRaw), [equipmentRaw]);
  const page = intParam(get("page"), 1);
  const view: ResourcesView = parseView(get("view"));

  const hasFilters = search !== "" || !!type || !!minCapacity || equipment.length > 0;

  /** Any filter change starts again from the first page */
  const setFilters = useCallback(
    (update: ResourceFiltersUpdate) => {
      const next: Record<string, string | number | null> = { page: null };
      if ("search" in update) next.search = update.search?.trim() || null;
      if ("type" in update) next.type = update.type ?? null;
      if ("minCapacity" in update) next.minCapacity = update.minCapacity ?? null;
      if ("equipment" in update) next.equipment = update.equipment?.join(",") || null;
      set(next);
    },
    [set],
  );

  const resetFilters = useCallback(
    () => set({ search: null, type: null, minCapacity: null, equipment: null, page: null }),
    [set],
  );

  const setPage = useCallback(
    (nextPage: number, options?: { push?: boolean }) =>
      set({ page: nextPage > 1 ? nextPage : null }, { push: options?.push ?? true }),
    [set],
  );

  const setView = useCallback(
    (nextView: ResourcesView) => set({ view: nextView === "cards" ? null : nextView }),
    [set],
  );

  return {
    filters: { search, type, minCapacity, equipment } satisfies ResourceFilters,
    page,
    view,
    hasFilters,
    setFilters,
    resetFilters,
    setPage,
    setView,
  };
}
