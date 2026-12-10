"use client";

import { useApiQuery } from "@/lib/api/use-api-query";
import { roomApi } from "../api/room-api";
import type { RoomQuery } from "../types";

export function useRooms(query: RoomQuery = {}) {
  return useApiQuery(JSON.stringify(query), (signal) => roomApi.list(query, signal));
}
