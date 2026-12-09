import { useTranslations } from "next-intl";
import { Skeleton } from "@/components/ui/skeleton";
import type { ScheduleView } from "../hooks/use-schedule-params";
import { COLUMN_WIDTH, ROOM_COLUMN_WIDTH, SLOT_MINUTES, TIMELINE_WIDTH } from "../utils/timeline";

// Fixed block positions (in half-hour columns) so the placeholder looks like a real day
const BLOCKS: [number, number][][] = [
  [[2, 2], [8, 4]],
  [[5, 2]],
  [[0, 4], [10, 2]],
  [[3, 3]],
  [[6, 6]],
];

function TimelineSkeleton() {
  return (
    <div className="overflow-hidden rounded-lg border border-border/70">
      <div style={{ minWidth: ROOM_COLUMN_WIDTH + TIMELINE_WIDTH }}>
        <div className="flex h-10 items-end border-b border-border/70 bg-muted/20 pb-2">
          <div style={{ width: ROOM_COLUMN_WIDTH }} />
          {SLOT_MINUTES.filter((minute) => minute % 60 === 0).map((minute) => (
            <div key={minute} className="flex justify-center" style={{ width: COLUMN_WIDTH * 2 }}>
              <Skeleton className="h-3 w-9" />
            </div>
          ))}
        </div>
        {BLOCKS.map((blocks, row) => (
          <div key={row} className="flex h-20 items-center border-b border-border/70 last:border-b-0">
            <div className="px-4" style={{ width: ROOM_COLUMN_WIDTH }}>
              <Skeleton className="h-4 w-20" />
            </div>
            <div className="relative h-full" style={{ width: TIMELINE_WIDTH }}>
              {blocks.map(([column, span]) => (
                <Skeleton
                  key={column}
                  className="absolute top-2 h-16 rounded-lg"
                  style={{ left: column * COLUMN_WIDTH + 2, width: span * COLUMN_WIDTH - 4 }}
                />
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/** Placeholder with the same layout as the timeline while the schedule loads */
export function ScheduleSkeleton({ view }: { view: ScheduleView }) {
  const tc = useTranslations("Common");
  return (
    <div role="status" aria-busy className="flex flex-col gap-3">
      <span className="sr-only">{tc("loading")}</span>
      {view === "day" && <TimelineSkeleton />}
      {view === "week" && Array.from({ length: 3 }, (_, index) => (
        <div key={index} className="flex flex-col gap-2">
          <Skeleton className="h-6 w-48" />
          {index === 0 && <TimelineSkeleton />}
        </div>
      ))}
    </div>
  );
}
