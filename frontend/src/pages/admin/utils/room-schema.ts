import { z } from "zod";
import type { ApiError } from "@/lib/api/client";
import type { Room } from "@/entities/room/types";

// Messages are Validation keys, translated in the form, so the schema stays language-free.
// Limits mirror backend CreateRoomDto.
const name = z.string().trim().min(1, "isNotEmpty").max(100, "maxLength");

export const roomSchema = z.object({
  nameUk: name,
  nameEn: name,
  type: z.enum(["DESK", "MEETING_ROOM"], { error: "isEnum" }),
  // The input gives a string; an empty one is "required", not "too small"
  capacity: z
    .string()
    .trim()
    .min(1, "isNotEmpty")
    // <string>: coerce accepts `unknown` by default, but pipe() needs it to accept the string above
    .pipe(z.coerce.number<string>({ error: "isInt" }).int("isInt").min(1, "min").max(100, "max")),
  equipment: z
    .array(z.string())
    .refine((items) => new Set(items).size === items.length, { error: "arrayUnique" }),
  isActive: z.boolean(),
});

export type RoomFormValues = z.input<typeof roomSchema>;
export type RoomFormOutput = z.output<typeof roomSchema>;
export type RoomField = keyof RoomFormValues;

export const emptyRoomValues: RoomFormValues = {
  nameUk: "",
  nameEn: "",
  type: "MEETING_ROOM",
  capacity: "1",
  equipment: [],
  isActive: true,
};

export function roomToValues(room: Room): RoomFormValues {
  return {
    nameUk: room.nameUk,
    nameEn: room.nameEn,
    type: room.type,
    capacity: String(room.capacity),
    equipment: room.equipment,
    isActive: room.isActive,
  };
}

/** First error message per field, e.g. { nameUk: "isNotEmpty" } */
export function fieldErrorsOf(error: z.ZodError): Partial<Record<RoomField, string>> {
  const result: Partial<Record<RoomField, string>> = {};
  for (const issue of error.issues) {
    const field = String(issue.path[0] ?? "") as RoomField;
    result[field] ??= issue.message;
  }
  return result;
}

/** Backend VALIDATION_FAILED field errors ("equipment.0" → "equipment") as rule names */
export function serverFieldErrors(error: ApiError): Partial<Record<RoomField, string>> {
  const result: Partial<Record<RoomField, string>> = {};
  for (const { field, rules } of error.fieldErrors) {
    const key = field.split(".")[0] as RoomField;
    if (rules[0]) result[key] ??= rules[0];
  }
  return result;
}
