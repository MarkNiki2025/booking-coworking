"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { ErrorState } from "@/components/data-states/error-state";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import { useRoom } from "@/entities/room/hooks/use-room";
import type { Room } from "@/entities/room/types";
import { RoomForm } from "./room-form";

interface RoomSheetProps {
  /** ?edit= value: "new", a room id, or null when closed */
  edit: string | null;
  /** Rooms of the current page; an opened room is usually one of them */
  rooms: Room[];
  /** False while the table is still loading: then we can't tell if the room is on this page */
  roomsLoaded: boolean;
  onClose: () => void;
  onSaved: () => void;
}

/** Right-side panel with the room form; open state lives in the URL. */
export function RoomSheet({ edit, rooms, roomsLoaded, onClose, onSaved }: RoomSheetProps) {
  const t = useTranslations("Admin");
  // Last opened value, so the form stays visible while the sheet slides out
  const [shown, setShown] = useState(edit);
  if (edit !== null && edit !== shown) setShown(edit);

  const isNew = shown === "new";
  const room = isNew ? undefined : rooms.find((r) => r.id === shown);

  return (
    <Sheet open={edit !== null} onOpenChange={(open) => !open && onClose()}>
      <SheetContent
        side="right"
        className="gap-0 data-[side=right]:w-full data-[side=right]:sm:max-w-md"
      >
        <SheetHeader className="border-b pr-12">
          <SheetTitle className="text-lg font-bold">{isNew ? t("newRoom") : t("editing")}</SheetTitle>
          <SheetDescription>{isNew ? t("newRoomHint") : t("editingHint")}</SheetDescription>
        </SheetHeader>
        {shown === null ? null : isNew ? (
          <RoomForm key="new" onSaved={onSaved} />
        ) : room ? (
          <RoomForm key={room.id} room={room} onSaved={onSaved} />
        ) : roomsLoaded ? (
          // Opened from a link: the room is on another page of the table
          <RemoteRoomForm key={shown} id={shown} onSaved={onSaved} />
        ) : (
          // Decide the source only once the table has loaded, so the form doesn't remount
          <FormSkeleton />
        )}
      </SheetContent>
    </Sheet>
  );
}

function RemoteRoomForm({ id, onSaved }: { id: string; onSaved: () => void }) {
  const { data, error, isLoading, reload } = useRoom(id);

  if (error) {
    return (
      <div className="p-4">
        <ErrorState error={error} onRetry={reload} isRetrying={isLoading} />
      </div>
    );
  }
  if (!data) return <FormSkeleton />;
  return <RoomForm room={data} onSaved={onSaved} />;
}

function FormSkeleton() {
  return (
    <div className="grid gap-4 p-4" aria-hidden>
      {[0, 1, 2, 3].map((i) => (
        <div key={i} className="grid gap-2">
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-11 w-full" />
        </div>
      ))}
    </div>
  );
}
