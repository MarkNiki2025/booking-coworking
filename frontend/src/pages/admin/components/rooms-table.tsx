"use client";

import { useLocale, useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useRoomLabels } from "@/entities/room/hooks/use-room-labels";
import { roomName } from "@/entities/room/room-name";
import type { Room } from "@/entities/room/types";
import type { SortColumn, SortOrder } from "../hooks/use-admin-params";
import { RoomStatusBadge } from "./room-status-badge";
import { SortHeader } from "./sort-header";

interface RoomsTableProps {
  rooms: Room[];
  selectedId: string | null;
  sortColumn: SortColumn;
  sortOrder: SortOrder;
  onSort: (column: SortColumn) => void;
  onEdit: (id: string) => void;
}

export function RoomsTable({ rooms, selectedId, sortColumn, sortOrder, onSort, onEdit }: RoomsTableProps) {
  const t = useTranslations("Admin");
  const locale = useLocale();
  const labels = useRoomLabels();

  return (
    <Table>
      <TableHeader>
        <TableRow className="border-border/70 hover:bg-transparent">
          <SortHeader order={sortColumn === "name" ? sortOrder : null} onSort={() => onSort("name")}>
            {t("name")}
          </SortHeader>
          <TableHead className="h-12 font-bold">{t("type")}</TableHead>
          <SortHeader
            order={sortColumn === "capacity" ? sortOrder : null}
            onSort={() => onSort("capacity")}
          >
            {t("capacity")}
          </SortHeader>
          <TableHead className="h-12 font-bold">{t("equipment")}</TableHead>
          <TableHead className="h-12 font-bold">{t("status")}</TableHead>
          <TableHead className="h-12">
            <span className="sr-only">{t("actions")}</span>
          </TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {rooms.map((room) => {
          const name = roomName(room, locale);
          return (
            <TableRow
              key={room.id}
              // Mouse shortcut; keyboard users get the "Edit" button in the last column
              onClick={() => onEdit(room.id)}
              className={`cursor-pointer border-border/70 ${selectedId === room.id ? "bg-primary/5" : ""}`}
              aria-current={selectedId === room.id ? "true" : undefined}
            >
              <TableCell className="py-4 text-base">{name}</TableCell>
              <TableCell className="py-4">{labels.type(room.type)}</TableCell>
              <TableCell className="py-4 text-base tabular-nums">{room.capacity}</TableCell>
              <TableCell className="py-4 whitespace-normal">
                {room.equipment.length === 0 ? (
                  <span className="text-muted-foreground">—</span>
                ) : (
                  <ul className="flex min-w-40 flex-wrap gap-1">
                    {room.equipment.map((key) => (
                      <li key={key} className="rounded-lg bg-muted px-2 py-0.5 text-xs text-muted-foreground">
                        {labels.equipment(key)}
                      </li>
                    ))}
                  </ul>
                )}
              </TableCell>
              <TableCell className="py-4">
                <RoomStatusBadge isActive={room.isActive} />
              </TableCell>
              <TableCell className="py-4 text-right">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={(event) => {
                    event.stopPropagation();
                    onEdit(room.id);
                  }}
                  aria-label={t("editRoom", { name })}
                >
                  {t("edit")}
                </Button>
              </TableCell>
            </TableRow>
          );
        })}
      </TableBody>
    </Table>
  );
}
