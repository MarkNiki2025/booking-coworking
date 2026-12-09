"use client";

import { useId, useState, type FormEvent } from "react";
import { useFormatter, useLocale, useTranslations } from "next-intl";
import { toast } from "sonner";

import { FormAlert } from "@/components/form/form-alert";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { bookingApi } from "@/entities/booking/api/booking-api";
import type { Schedule } from "@/entities/booking/types";
import { roomName } from "@/entities/room/room-name";
import { useErrorText } from "@/i18n/use-error-text";
import { ApiError } from "@/lib/api/client";
import type { TimeSlot } from "@/lib/api/types";
import {
  BOOKING_RULES,
  endOptions,
  formatMinutes,
  kyivDateKey,
  kyivMinutes,
  startOptions,
  todayKyiv,
  toKyivIso,
} from "@/lib/time";
import { pickEnd, pickStart } from "../utils/booking-form";
import { validDateKey } from "../utils/timeline";

type Rooms = Schedule["rooms"];

interface BookingDialogProps {
  open: boolean;
  rooms: Rooms;
  /** Values from the URL, used once when the dialog opens */
  initialRoomId: string | null;
  initialDate: string;
  initialStart: number | null;
  now: Date;
  onClose: () => void;
  onCreated: () => void;
}

export function BookingDialog({ open, onClose, ...formProps }: BookingDialogProps) {
  return (
    <Dialog open={open} onOpenChange={(next) => !next && onClose()}>
      <DialogContent className="sm:max-w-md">
        {/* The popup unmounts when closed, so the form state starts fresh on every open */}
        <BookingForm {...formProps} />
      </DialogContent>
    </Dialog>
  );
}

interface FormState {
  roomId: string;
  date: string;
  start: number | null;
  end: number;
}

function initialForm(
  rooms: Rooms,
  roomId: string | null,
  dateKey: string,
  start: number | null,
  now: Date,
): FormState {
  const today = todayKyiv(now);
  const date = dateKey < today ? today : dateKey;
  const first = pickStart(startOptions(date, now), start);
  return {
    // An unknown or inactive room is not silently replaced: the user picks one
    roomId: rooms.some((room) => room.id === roomId) ? (roomId ?? "") : "",
    date,
    start: first,
    end: first === null ? BOOKING_RULES.openMinutes + 60 : pickEnd(first),
  };
}

type BookingFormProps = Omit<BookingDialogProps, "open" | "onClose">;

function BookingForm({ rooms, initialRoomId, initialDate, initialStart, now, onCreated }: BookingFormProps) {
  const t = useTranslations("Schedule");
  const tc = useTranslations("Common");
  const locale = useLocale();
  const format = useFormatter();
  const errorText = useErrorText();
  const id = useId();

  const [form, setForm] = useState(() => initialForm(rooms, initialRoomId, initialDate, initialStart, now));
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [suggestions, setSuggestions] = useState<TimeSlot[]>([]);

  const starts = startOptions(form.date, now);
  const noTimeLeft = starts.length === 0;

  // `now` ticks every minute: a selected start that just passed would show one time but send another
  if (form.start !== null && !starts.includes(form.start)) {
    const start = pickStart(starts, null);
    setForm((prev) => ({ ...prev, start, end: start === null ? prev.end : pickEnd(start, prev.end) }));
  }
  const room = rooms.find((item) => item.id === form.roomId);

  function update(next: Partial<FormState>) {
    setForm((prev) => ({ ...prev, ...next }));
    setError(null);
  }

  function changeDate(value: string) {
    const date = validDateKey(value);
    if (!date) return;
    const start = pickStart(startOptions(date, now), form.start);
    update({ date, start, end: start === null ? form.end : pickEnd(start, form.end) });
    setSuggestions([]);
  }

  function changeStart(start: number) {
    update({ start, end: pickEnd(start, form.end) });
  }

  function applySuggestion(slot: TimeSlot) {
    const start = new Date(slot.startAt);
    update({
      date: kyivDateKey(start),
      start: kyivMinutes(start),
      end: kyivMinutes(new Date(slot.endAt)),
    });
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!form.roomId || form.start === null) return;
    setPending(true);
    setError(null);
    setSuggestions([]);
    try {
      await bookingApi.create({
        roomId: form.roomId,
        startAt: toKyivIso(form.date, form.start),
        endAt: toKyivIso(form.date, form.end),
      });
      toast.success(t("created"));
      onCreated();
    } catch (err) {
      const code = err instanceof ApiError ? err.code : "UNKNOWN";
      if (err instanceof ApiError && code === "BOOKING_CONFLICT" && err.suggestions.length > 0) {
        setSuggestions(err.suggestions);
      } else {
        setError(errorText.error(code));
      }
    } finally {
      setPending(false);
    }
  }

  function slotLabel(slot: TimeSlot) {
    const start = new Date(slot.startAt);
    const end = new Date(slot.endAt);
    // A suggestion on another day also needs its date
    if (kyivDateKey(start) !== form.date) {
      return format.dateTimeRange(start, end, {
        day: "numeric",
        month: "short",
        hour: "2-digit",
        minute: "2-digit",
        hourCycle: "h23",
      });
    }
    return format.dateTimeRange(start, end, { hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
  }

  const selectClass =
    "h-11 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50";

  return (
    <form onSubmit={submit} className="grid gap-4">
      <DialogHeader>
        <DialogTitle>{t("bookingTitle", { room: room ? roomName(room, locale) : t("room") })}</DialogTitle>
      </DialogHeader>

      <div className="grid gap-4">
        <div className="grid gap-2">
          <Label htmlFor={`${id}-room`}>{t("room")}</Label>
          <select
            id={`${id}-room`}
            value={form.roomId}
            onChange={(event) => update({ roomId: event.target.value })}
            className={selectClass}
            required
          >
            {form.roomId === "" && (
              <option value="" disabled>
                {t("chooseRoom")}
              </option>
            )}
            {rooms.map((item) => (
              <option key={item.id} value={item.id}>
                {roomName(item, locale)}
              </option>
            ))}
          </select>
        </div>

        <div className="grid gap-2">
          <Label htmlFor={`${id}-date`}>{t("date")}</Label>
          <Input
            id={`${id}-date`}
            type="date"
            value={form.date}
            min={todayKyiv(now)}
            onChange={(event) => changeDate(event.target.value)}
            className="h-11"
            required
          />
        </div>

        {noTimeLeft ? (
          <p role="status" className="rounded-lg bg-muted px-3 py-2 text-sm text-muted-foreground">
            {t("noTimeLeft")}
          </p>
        ) : (
          <div className="grid grid-cols-2 gap-3">
            <div className="grid gap-2">
              <Label htmlFor={`${id}-start`}>{t("start")}</Label>
              <select
                id={`${id}-start`}
                value={form.start ?? ""}
                onChange={(event) => changeStart(Number(event.target.value))}
                className={selectClass}
              >
                {starts.map((minute) => (
                  <option key={minute} value={minute}>
                    {formatMinutes(minute)}
                  </option>
                ))}
              </select>
            </div>
            <div className="grid gap-2">
              <Label htmlFor={`${id}-end`}>{t("end")}</Label>
              <select
                id={`${id}-end`}
                value={form.end}
                onChange={(event) => update({ end: Number(event.target.value) })}
                className={selectClass}
              >
                {form.start !== null &&
                  endOptions(form.start).map((minute) => (
                    <option key={minute} value={minute}>
                      {formatMinutes(minute)}
                    </option>
                  ))}
              </select>
            </div>
          </div>
        )}

        {suggestions.length > 0 && (
          <div role="alert" className="rounded-lg bg-destructive/10 p-3 text-sm">
            <p className="mb-2 text-destructive">{t("conflict")}</p>
            <div className="flex flex-wrap gap-2">
              {suggestions.map((slot) => {
                const start = new Date(slot.startAt);
                const selected =
                  kyivDateKey(start) === form.date &&
                  kyivMinutes(start) === form.start &&
                  kyivMinutes(new Date(slot.endAt)) === form.end;
                return (
                  <button
                    key={slot.startAt}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => applySuggestion(slot)}
                    className="rounded-lg border border-border bg-background px-2.5 py-1.5 outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50 aria-pressed:border-primary aria-pressed:text-primary"
                  >
                    {slotLabel(slot)}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {error && <FormAlert message={error} />}
      </div>

      <DialogFooter>
        <DialogClose render={<Button variant="outline" />}>{tc("cancel")}</DialogClose>
        <Button type="submit" disabled={pending || !form.roomId || noTimeLeft || form.start === null}>
          {pending ? tc("loading") : t("book")}
        </Button>
      </DialogFooter>
    </form>
  );
}
