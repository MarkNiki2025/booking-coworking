"use client";

import { useApiQuery } from "@/lib/api/use-api-query";
import { roomApi } from "../api/room-api";

export function useRoom(id: string) {
  return useApiQuery(id, (signal) => roomApi.get(id, signal));
}
