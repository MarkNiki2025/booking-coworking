"use client";

import { useState, type FormEvent } from "react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { roomApi } from "@/entities/room/api/room-api";
import type { Room } from "@/entities/room/types";
import { useErrorText } from "@/i18n/use-error-text";
import { ApiError } from "@/lib/api/client";
import {
  emptyRoomValues,
  fieldErrorsOf,
  roomSchema,
  roomToValues,
  serverFieldErrors,
  type RoomField,
  type RoomFormOutput,
  type RoomFormValues,
} from "../utils/room-schema";

type Errors = Partial<Record<RoomField, string>>;

/**
 * Room form state: values, Zod validation, backend field errors,
 * and the "disable room?" confirmation before saving.
 */
export function useRoomForm(room: Room | undefined, onSaved: () => void) {
  const t = useTranslations("Admin");
  const errorText = useErrorText();

  const [values, setValues] = useState<RoomFormValues>(room ? roomToValues(room) : emptyRoomValues);
  const [errors, setErrors] = useState<Errors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  // Parsed values waiting for the user to confirm disabling the room
  const [pendingDisable, setPendingDisable] = useState<RoomFormOutput | null>(null);

  function update<K extends RoomField>(field: K, value: RoomFormValues[K]) {
    setValues((prev) => ({ ...prev, [field]: value }));
    setErrors(({ [field]: _removed, ...rest }) => rest as Errors);
    setFormError(null);
  }

  function fieldError(field: RoomField): string | undefined {
    const rule = errors[field];
    return rule ? errorText.rule(rule) : undefined;
  }

  async function save(input: RoomFormOutput): Promise<void> {
    setSaving(true);
    setFormError(null);
    try {
      if (room) {
        await roomApi.update(room.id, input);
        toast.success(t("updated"));
      } else {
        await roomApi.create(input);
        toast.success(t("created"));
      }
      onSaved();
    } catch (error) {
      const apiError = error instanceof ApiError ? error : new ApiError(0, { code: "UNKNOWN" });
      const fields = serverFieldErrors(apiError);
      if (apiError.code === "VALIDATION_FAILED" && Object.keys(fields).length > 0) {
        setErrors(fields);
      } else {
        setFormError(errorText.error(apiError.code));
      }
    } finally {
      setSaving(false);
    }
  }

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsed = roomSchema.safeParse(values);
    if (!parsed.success) {
      setErrors(fieldErrorsOf(parsed.error));
      return;
    }
    setErrors({});
    // Disabling stops new bookings, so ask first
    if (room?.isActive && !parsed.data.isActive) {
      setPendingDisable(parsed.data);
      return;
    }
    void save(parsed.data);
  }

  async function confirmDisable() {
    if (pendingDisable) await save(pendingDisable);
  }

  return {
    values,
    update,
    fieldError,
    formError,
    saving,
    onSubmit,
    disableOpen: pendingDisable !== null,
    closeDisable: () => setPendingDisable(null),
    confirmDisable,
  };
}
