import type { Room } from "./types";

export function roomName(room: Pick<Room, "nameUk" | "nameEn">, locale: string): string {
  return locale === "uk" ? room.nameUk : room.nameEn;
}
