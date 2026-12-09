import type { Room } from "@/entities/room/types";

/** Room name in the current language. */
export function roomName(room: Pick<Room, "nameUk" | "nameEn">, locale: string): string {
  return locale === "uk" ? room.nameUk : room.nameEn;
}
