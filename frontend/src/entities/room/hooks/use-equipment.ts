"use client";

import { useApiQuery } from "@/lib/api/use-api-query";
import { roomApi } from "../api/room-api";

/** Equipment keys for filters and the room form. */
export function useEquipment() {
  return useApiQuery("equipment", (signal) => roomApi.equipment(signal));
}
