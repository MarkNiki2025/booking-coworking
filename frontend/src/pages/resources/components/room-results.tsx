import { Card } from "@/components/ui/card";
import type { Room } from "@/entities/room/types";
import type { ResourcesView } from "../utils/filters";
import { RoomCard } from "./room-card";
import { RoomRow } from "./room-row";

/** Loaded rooms as a card grid or a compact list. */
export function RoomResults({ rooms, view }: { rooms: Room[]; view: ResourcesView }) {
  if (view === "list") {
    return (
      <Card className="gap-0 py-0">
        <ul className="divide-y">
          {rooms.map((room) => (
            <RoomRow key={room.id} room={room} />
          ))}
        </ul>
      </Card>
    );
  }

  return (
    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {rooms.map((room) => (
        <li key={room.id}>
          <RoomCard room={room} />
        </li>
      ))}
    </ul>
  );
}
