import type { PaginationQuery } from "@/lib/api/types";

export type RoomType = "DESK" | "MEETING_ROOM";

export interface Room {
  id: string;
  nameUk: string;
  nameEn: string;
  type: RoomType;
  capacity: number;
  isActive: boolean;
  /** Equipment keys, translated via the Equipment namespace */
  equipment: string[];
}

export type RoomSortField = "nameUk" | "nameEn" | "capacity" | "createdAt";

export type RoomQuery = PaginationQuery & {
  /** Searches both the Ukrainian and the English name */
  search?: string;
  type?: RoomType;
  minCapacity?: number;
  /** The room must have all of them */
  equipment?: string[];
  /** Admin only: include disabled rooms */
  includeInactive?: boolean;
  sortBy?: RoomSortField;
  sortOrder?: "asc" | "desc";
};

export interface CreateRoomInput {
  nameUk: string;
  nameEn: string;
  type: RoomType;
  capacity: number;
  equipment?: string[];
  isActive?: boolean;
}

/** `{ isActive: false }` disables a room */
export type UpdateRoomInput = Partial<CreateRoomInput>;
