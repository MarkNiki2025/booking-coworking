"use client";

import { useLocale, useTranslations } from "next-intl";

import type { Schedule, ScheduleItem } from "@/entities/booking/types";
import { roomName } from "@/entities/room/room-name";
import { canCancelInTime, formatMinutes, kyivMinutes, kyivToDate, todayKyiv } from "@/lib/time";
import {
  blockPosition,
  COLUMN_WIDTH,
  HALF_HOUR_COUNT,
  isSlotOccupied,
  nowLineOffset,
  ROOM_COLUMN_WIDTH,
  SLOT_MINUTES,
  TIMELINE_WIDTH,
} from "../utils/timeline";

type RoomRow = Schedule["rooms"][number];

interface DayTimelineProps {
  rooms: RoomRow[];
  /** Bookings of this day only */
  bookings: ScheduleItem[];
  dateKey: string;
  now: Date;
  isAdmin: boolean;
  onSelect: (roomId: string, minute: number) => void;
  onCancel: (item: ScheduleItem) => void;
}

export function DayTimeline({ rooms, bookings, dateKey, now, isAdmin, onSelect, onCancel }: DayTimelineProps) {
  const t = useTranslations("Schedule");
  const locale = useLocale();
  const nowOffset = dateKey === todayKyiv(now) ? nowLineOffset(now) : null;

  return (
    <div className="overflow-x-auto rounded-lg border border-border/70">
      <div className="relative" style={{ minWidth: ROOM_COLUMN_WIDTH + TIMELINE_WIDTH }}>
        <div
          className="grid border-b border-border/70 bg-muted/20"
          style={{ gridTemplateColumns: `${ROOM_COLUMN_WIDTH}px repeat(${HALF_HOUR_COUNT}, ${COLUMN_WIDTH}px)` }}
        >
          <div className="sticky left-0 z-30 h-10 bg-background" />
          {SLOT_MINUTES.map((minute) => (
            <div
              key={minute}
              className="flex h-10 items-end justify-center border-l border-border/50 pb-2 text-xs text-muted-foreground"
            >
              {minute % 60 === 0 ? formatMinutes(minute) : ""}
            </div>
          ))}
        </div>

        {rooms.map((room) => {
          const name = roomName(room, locale);
          const roomBookings = bookings.filter((booking) => booking.roomId === room.id);

          return (
            <div
              key={room.id}
              className="grid border-b border-border/70 last:border-b-0"
              style={{ gridTemplateColumns: `${ROOM_COLUMN_WIDTH}px ${TIMELINE_WIDTH}px` }}
            >
              {/* Sticky so the room stays visible while scrolling the hours on a phone */}
              <div className="sticky left-0 z-30 flex h-20 items-center bg-background px-4 font-semibold">
                <span className="line-clamp-2">{name}</span>
              </div>
              <div className="relative h-20">
                {SLOT_MINUTES.map((minute, index) => {
                  const inPast = kyivToDate(dateKey, minute) <= now;
                  const occupied = isSlotOccupied(roomBookings, room.id, dateKey, minute);
                  return (
                    <button
                      key={minute}
                      type="button"
                      disabled={inPast || occupied}
                      onClick={() => onSelect(room.id, minute)}
                      // Past time is shaded so it doesn't look like a free slot that ignores clicks
                      className={`group absolute top-0 h-20 border-l border-border/50 text-primary outline-none disabled:cursor-not-allowed ${
                        inPast ? "bg-muted/60" : "cursor-pointer hover:bg-primary/5 focus-visible:bg-primary/10"
                      }`}
                      style={{ left: index * COLUMN_WIDTH, width: COLUMN_WIDTH }}
                      aria-label={t("slotLabel", { room: name, time: formatMinutes(minute) })}
                    >
                      {!inPast && !occupied && (
                        <span className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-md border border-dashed border-primary bg-background px-1.5 py-1 text-xs whitespace-nowrap opacity-0 transition group-hover:opacity-100 group-focus-visible:opacity-100">
                          + {t("choose")}
                        </span>
                      )}
                    </button>
                  );
                })}

                {roomBookings.map((booking) => (
                  <BookingBlock
                    key={booking.id}
                    booking={booking}
                    now={now}
                    isAdmin={isAdmin}
                    onCancel={onCancel}
                  />
                ))}
              </div>
            </div>
          );
        })}

        {nowOffset !== null && (
          <div
            aria-hidden
            className="pointer-events-none absolute top-10 bottom-0 z-20 w-0.5 -translate-x-1/2 bg-red-500 dark:bg-red-400"
            style={{ left: ROOM_COLUMN_WIDTH + nowOffset }}
          />
        )}
      </div>
    </div>
  );
}

interface BookingBlockProps {
  booking: ScheduleItem;
  now: Date;
  isAdmin: boolean;
  onCancel: (item: ScheduleItem) => void;
}

function BookingBlock({ booking, now, isAdmin, onCancel }: BookingBlockProps) {
  const t = useTranslations("Schedule");
  const startAt = new Date(booking.startAt);
  const start = kyivMinutes(startAt);
  const end = kyivMinutes(new Date(booking.endAt));
  const position = blockPosition(start, end);
  if (!position) return null;

  const time = `${formatMinutes(start)}–${formatMinutes(end)}`;
  // Same rule as the backend: admins until the booking ends, users until 1 h before the start
  const cancellable =
    booking.isMine &&
    (isAdmin ? new Date(booking.endAt) > now : canCancelInTime(startAt, now));
  // Own future booking that is too close to its start: say why it can't be cancelled
  const tooLate = booking.isMine && !cancellable && startAt > now;
  const showUser = isAdmin && booking.userName;

  const className = `absolute top-2 z-10 h-16 overflow-hidden rounded-lg px-2 py-1.5 text-left text-sm shadow-sm ${
    booking.isMine ? "bg-primary text-primary-foreground" : "bg-muted text-foreground"
  }`;
  const style = { left: position.left + 2, width: Math.max(32, position.width - 4) };
  const content = (
    <>
      <span className="block truncate font-medium">{booking.isMine ? t("myBooking") : t("busy")}</span>
      {showUser && <span className="block truncate text-xs opacity-80">{booking.userName}</span>}
    </>
  );

  if (cancellable) {
    return (
      <button
        type="button"
        onClick={() => onCancel(booking)}
        aria-label={t("ownBookingCancel", { time })}
        title={t("ownBookingCancel", { time })}
        className={`${className} cursor-pointer outline-none hover:bg-primary/85 focus-visible:ring-3 focus-visible:ring-ring/50`}
        style={style}
      >
        {content}
      </button>
    );
  }

  // Other people's bookings and ones that can no longer be cancelled are not interactive
  return (
    <div className={className} style={style} title={tooLate ? `${time} · ${t("cancelTooLate")}` : time}>
      {content}
      <span className="sr-only">{tooLate ? `${time}. ${t("cancelTooLate")}` : time}</span>
    </div>
  );
}
