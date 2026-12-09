"use client";

import { useApiQuery } from "@/lib/api/use-api-query";
import { roomApi } from "../api/room-api";
import type { RoomQuery } from "../types";

/** Paginated room list; reloads when the filters change. */
export function useRooms(query: RoomQuery = {}) {
  return useApiQuery(JSON.stringify(query), (signal) => roomApi.list(query, signal));
}
