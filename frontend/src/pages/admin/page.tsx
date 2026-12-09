"use client";

import { useMemo, useState } from "react";
import { ArrowDown, ArrowUp, Plus, X } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { roomApi } from "@/entities/room/api/room-api";
import { useEquipment } from "@/entities/room/hooks/use-equipment";
import { useRooms } from "@/entities/room/hooks/use-rooms";
import type { Room, RoomSortField } from "@/entities/room/types";
import { useAuthStore } from "@/entities/user/auth-store";

type Draft = {
  nameUk: string;
  nameEn: string;
  capacity: number;
  equipment: string[];
  isActive: boolean;
};

const emptyDraft: Draft = {
  nameUk: "",
  nameEn: "",
  capacity: 1,
  equipment: [],
  isActive: true,
};

export function AdminPage() {
  const locale = useLocale();
  const t = useTranslations("Admin");
  const te = useTranslations("Equipment");
  const tc = useTranslations("Common");
  const isAdmin = useAuthStore((s) => s.user?.role === "ADMIN");

  const [sortBy, setSortBy] = useState<RoomSortField>("nameUk");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("asc");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [draft, setDraft] = useState<Draft>(emptyDraft);
  const [saving, setSaving] = useState(false);

  const roomsQuery = useRooms({
    page: 1,
    pageSize: 50,
    includeInactive: true,
    sortBy,
    sortOrder,
  });
  const equipmentQuery = useEquipment();
  const rooms = useMemo(() => roomsQuery.data?.items ?? [], [roomsQuery.data]);

  if (!isAdmin) {
    return (
      <div className="rounded-xl border bg-card p-8 text-center text-muted-foreground">
        {t("noAccess")}
      </div>
    );
  }

  function selectRoom(room: Room) {
    setSelectedId(room.id);
    setDraft({
      nameUk: room.nameUk,
      nameEn: room.nameEn,
      capacity: room.capacity,
      equipment: room.equipment,
      isActive: room.isActive,
    });
  }

  function startCreating() {
    setSelectedId(null);
    setDraft(emptyDraft);
  }

  function toggleSort(field: "nameUk" | "capacity") {
    if (sortBy === field) {
      setSortOrder((current) => (current === "asc" ? "desc" : "asc"));
      return;
    }
    setSortBy(field);
    setSortOrder("asc");
  }

  function toggleEquipment(key: string) {
    setDraft((current) => ({
      ...current,
      equipment: current.equipment.includes(key)
        ? current.equipment.filter((item) => item !== key)
        : [...current.equipment, key],
    }));
  }

  async function saveRoom() {
    if (!draft.nameUk.trim() || draft.capacity < 1) return;

    setSaving(true);
    try {
      const input = {
        nameUk: draft.nameUk.trim(),
        nameEn: draft.nameEn.trim() || draft.nameUk.trim(),
        capacity: draft.capacity,
        equipment: draft.equipment,
        isActive: draft.isActive,
      };

      if (selectedId) {
        await roomApi.update(selectedId, input);
        toast.success(t("updated"));
      } else {
        const created = await roomApi.create({ ...input, type: "MEETING_ROOM" });
        setSelectedId(created.id);
        setDraft({
          nameUk: created.nameUk,
          nameEn: created.nameEn,
          capacity: created.capacity,
          equipment: created.equipment,
          isActive: created.isActive,
        });
        toast.success(t("created"));
      }
      roomsQuery.reload();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t("saveError"));
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="min-h-[calc(100vh-8rem)] overflow-hidden rounded-xl border border-border/70 bg-card shadow-sm">
      <div className="grid min-h-[calc(100vh-8rem)] lg:grid-cols-[minmax(0,1fr)_300px]">
        <section className="min-w-0 border-b border-border/70 p-5 lg:border-r lg:border-b-0 lg:p-6">
          <div className="mb-5 flex items-center justify-between">
            <h1 className="text-xl font-bold">{t("title")}</h1>
            <Button onClick={startCreating} size="lg">
              <Plus />
              {t("add")}
            </Button>
          </div>

          {roomsQuery.isLoading && !roomsQuery.data ? (
            <div className="py-12 text-center text-sm text-muted-foreground">{tc("loading")}...</div>
          ) : roomsQuery.error ? (
            <div className="py-12 text-center text-sm text-destructive">{tc("error")}</div>
          ) : rooms.length === 0 ? (
            <div className="py-12 text-center text-sm text-muted-foreground">{t("empty")}</div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow className="border-border/70 hover:bg-transparent">
                  <TableHead className="h-12 px-2">
                    <button
                      type="button"
                      onClick={() => toggleSort("nameUk")}
                      className="flex items-center gap-1 font-bold"
                    >
                      {t("name")}
                      {sortBy === "nameUk" &&
                        (sortOrder === "asc" ? <ArrowUp className="size-4" /> : <ArrowDown className="size-4" />)}
                    </button>
                  </TableHead>
                  <TableHead className="h-12 w-[28%] px-2">
                    <button
                      type="button"
                      onClick={() => toggleSort("capacity")}
                      className="flex items-center gap-1 font-bold"
                    >
                      {t("capacity")}
                      {sortBy === "capacity" &&
                        (sortOrder === "asc" ? <ArrowUp className="size-4" /> : <ArrowDown className="size-4" />)}
                    </button>
                  </TableHead>
                  <TableHead className="h-12 w-[25%] px-2 font-bold">{t("status")}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {rooms.map((room) => (
                  <TableRow
                    key={room.id}
                    onClick={() => selectRoom(room)}
                    className={`cursor-pointer border-border/70 ${selectedId === room.id ? "bg-primary/5" : ""}`}
                    aria-selected={selectedId === room.id}
                  >
                    <TableCell className="px-2 py-4 text-base">
                      {locale === "uk" ? room.nameUk : room.nameEn}
                    </TableCell>
                    <TableCell className="px-2 py-4 text-base">{room.capacity}</TableCell>
                    <TableCell className="px-2 py-4">
                      {room.isActive ? (
                        <span className="rounded-full bg-emerald-50 px-3 py-1 text-sm text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400">
                          {t("active")}
                        </span>
                      ) : (
                        <span className="rounded-full bg-amber-50 px-3 py-1 text-sm text-amber-700 dark:bg-amber-950/40 dark:text-amber-400">
                          {t("disabled")}
                        </span>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </section>

        <aside className="p-5 lg:p-6">
          <h2 className="mb-5 text-lg font-bold">{selectedId ? t("editing") : t("newRoom")}</h2>

          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="room-name" className="text-base">{t("name")}</Label>
              <Input
                id="room-name"
                value={draft.nameUk}
                onChange={(event) => setDraft((current) => ({ ...current, nameUk: event.target.value }))}
                placeholder={locale === "uk" ? "Alpha" : "Alpha"}
                className="h-11"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="room-capacity" className="text-base">{t("capacity")}</Label>
              <Input
                id="room-capacity"
                type="number"
                min={1}
                max={100}
                value={draft.capacity}
                onChange={(event) =>
                  setDraft((current) => ({ ...current, capacity: Number(event.target.value) || 1 }))
                }
                className="h-11"
              />
            </div>

            <fieldset className="space-y-2">
              <legend className="text-base font-medium">{t("equipment")}</legend>
              <div className="flex flex-wrap gap-2">
                {(equipmentQuery.data ?? []).map((key) => {
                  const selected = draft.equipment.includes(key);
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => toggleEquipment(key)}
                      className={
                        selected
                          ? "inline-flex h-7 items-center gap-1 rounded-lg bg-primary/10 px-2.5 text-sm text-primary"
                          : "inline-flex h-7 items-center gap-1 rounded-lg bg-muted px-2.5 text-sm text-muted-foreground"
                      }
                    >
                      {te(key as Parameters<typeof te>[0])}
                      {selected && <X className="size-3.5" />}
                    </button>
                  );
                })}
              </div>
            </fieldset>

            <fieldset className="space-y-2">
              <legend className="text-base font-medium">{t("activeLabel")}</legend>
              <div className="space-y-2">
                <label className="flex items-center gap-2 text-base">
                  <input
                    type="radio"
                    name="is-active"
                    checked={draft.isActive}
                    onChange={() => setDraft((current) => ({ ...current, isActive: true }))}
                    className="accent-primary"
                  />
                  {t("yes")}
                </label>
                <label className="flex items-center gap-2 text-base">
                  <input
                    type="radio"
                    name="is-active"
                    checked={!draft.isActive}
                    onChange={() => setDraft((current) => ({ ...current, isActive: false }))}
                    className="accent-primary"
                  />
                  {t("no")}
                </label>
              </div>
            </fieldset>

            <Button onClick={saveRoom} disabled={saving || !draft.nameUk.trim()} size="lg" className="mt-1">
              {saving ? tc("loading") : tc("save")}
            </Button>
          </div>
        </aside>
      </div>
    </div>
  );
}
