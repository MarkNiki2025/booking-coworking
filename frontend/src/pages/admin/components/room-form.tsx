"use client";

import { useTranslations } from "next-intl";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { FormAlert } from "@/components/form/form-alert";
import { describedBy, FormField } from "@/components/form/form-field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useRoomLabels } from "@/entities/room/hooks/use-room-labels";
import type { Room, RoomType } from "@/entities/room/types";
import { useRoomForm } from "../hooks/use-room-form";
import { EquipmentChipsPicker } from "./equipment-chips-picker";

const ROOM_TYPES: RoomType[] = ["DESK", "MEETING_ROOM"];

interface RoomFormProps {
  /** Missing for a new room */
  room?: Room;
  onSaved: () => void;
}

export function RoomForm({ room, onSaved }: RoomFormProps) {
  const t = useTranslations("Admin");
  const tc = useTranslations("Common");
  const labels = useRoomLabels();
  const form = useRoomForm(room, onSaved);
  const { values, update, fieldError } = form;

  const typeItems = ROOM_TYPES.map((type) => ({ value: type, label: labels.type(type) }));
  const nameUkError = fieldError("nameUk");
  const nameEnError = fieldError("nameEn");
  const typeError = fieldError("type");
  const capacityError = fieldError("capacity");

  return (
    <>
      <form onSubmit={form.onSubmit} noValidate className="flex min-h-0 flex-1 flex-col">
        <div className="grid flex-1 content-start gap-4 overflow-y-auto p-4">
          {form.formError && <FormAlert message={form.formError} />}

          <FormField id="room-name-uk" label={t("nameUk")} error={nameUkError}>
            <Input
              id="room-name-uk"
              lang="uk"
              value={values.nameUk}
              onChange={(event) => update("nameUk", event.target.value)}
              aria-invalid={!!nameUkError}
              aria-describedby={describedBy("room-name-uk", nameUkError)}
              maxLength={100}
              autoComplete="off"
              className="h-11"
            />
          </FormField>

          <FormField id="room-name-en" label={t("nameEn")} error={nameEnError}>
            <Input
              id="room-name-en"
              lang="en"
              value={values.nameEn}
              onChange={(event) => update("nameEn", event.target.value)}
              aria-invalid={!!nameEnError}
              aria-describedby={describedBy("room-name-en", nameEnError)}
              maxLength={100}
              autoComplete="off"
              className="h-11"
            />
          </FormField>

          <FormField id="room-type" label={t("type")} error={typeError}>
            <Select
              items={typeItems}
              value={values.type}
              onValueChange={(value) => {
                if (value) update("type", value as RoomType);
              }}
            >
              <SelectTrigger
                id="room-type"
                className="h-11 w-full"
                aria-invalid={!!typeError}
                aria-describedby={describedBy("room-type", typeError)}
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {typeItems.map((item) => (
                  <SelectItem key={item.value} value={item.value}>
                    {item.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </FormField>

          <FormField id="room-capacity" label={t("capacity")} error={capacityError} hint={t("capacityHint")}>
            <Input
              id="room-capacity"
              type="number"
              inputMode="numeric"
              min={1}
              max={100}
              step={1}
              value={values.capacity}
              onChange={(event) => update("capacity", event.target.value)}
              aria-invalid={!!capacityError}
              aria-describedby={describedBy("room-capacity", capacityError, t("capacityHint"))}
              className="h-11"
            />
          </FormField>

          <EquipmentChipsPicker
            legend={t("equipment")}
            value={values.equipment}
            onChange={(equipment) => update("equipment", equipment)}
            error={fieldError("equipment")}
          />

          <fieldset className="grid gap-2">
            <legend className="mb-2 text-sm font-medium">{t("activeLabel")}</legend>
            <label className="flex items-center gap-2 text-base">
              <input
                type="radio"
                name="is-active"
                checked={values.isActive}
                onChange={() => update("isActive", true)}
                className="size-4 accent-primary"
              />
              {t("yes")}
            </label>
            <label className="flex items-center gap-2 text-base">
              <input
                type="radio"
                name="is-active"
                checked={!values.isActive}
                onChange={() => update("isActive", false)}
                className="size-4 accent-primary"
              />
              {t("no")}
            </label>
          </fieldset>
        </div>

        <div className="border-t p-4">
          <Button type="submit" disabled={form.saving} size="lg" className="w-full sm:w-auto">
            {form.saving ? tc("loading") : tc("save")}
          </Button>
        </div>
      </form>

      <ConfirmDialog
        open={form.disableOpen}
        onOpenChange={(open) => !open && form.closeDisable()}
        title={t("disableTitle")}
        description={t("disableDescription")}
        confirmLabel={t("disableConfirm")}
        destructive
        onConfirm={form.confirmDisable}
      />
    </>
  );
}
