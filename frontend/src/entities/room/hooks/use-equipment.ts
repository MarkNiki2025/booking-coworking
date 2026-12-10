"use client";

import { useApiQuery } from "@/lib/api/use-api-query";
import { roomApi } from "../api/room-api";

export function useEquipment() {
  return useApiQuery("equipment", (signal) => roomApi.equipment(signal));
}
