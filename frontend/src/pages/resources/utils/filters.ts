import type { RoomType } from "@/entities/room/types";

export const PAGE_SIZE = 9;

export const ROOM_TYPES: RoomType[] = ["DESK", "MEETING_ROOM"];

/** Choices for the "seats: N+" filter */
export const CAPACITY_OPTIONS = [2, 4, 6, 8, 10] as const;

export type ResourcesView = "cards" | "list";

export function parseView(value: string | null): ResourcesView {
  return value === "list" ? "list" : "cards";
}

export function parseRoomType(value: string | null): RoomType | undefined {
  return ROOM_TYPES.find((type) => type === value);
}

/** `a,b` from the URL → ["a", "b"], without empty parts and duplicates */
export function parseList(value: string | null): string[] {
  if (!value) return [];
  return [...new Set(value.split(",").map((part) => part.trim()).filter(Boolean))];
}
