import { api } from "@/lib/api/client";
import type { Paginated } from "@/lib/api/types";
import type { CreateRoomInput, Room, RoomQuery, UpdateRoomInput } from "../types";

export const roomApi = {
  list: (query: RoomQuery = {}, signal?: AbortSignal) =>
    api<Paginated<Room>>("/rooms", { query, signal }),
  get: (id: string, signal?: AbortSignal) => api<Room>(`/rooms/${id}`, { signal }),
  /** Admin only */
  create: (input: CreateRoomInput) => api<Room>("/rooms", { method: "POST", body: input }),
  /** Admin only */
  update: (id: string, input: UpdateRoomInput) =>
    api<Room>(`/rooms/${id}`, { method: "PATCH", body: input }),
  /** Keys for the equipment filter */
  equipment: (signal?: AbortSignal) => api<string[]>("/equipment", { signal }),
};
