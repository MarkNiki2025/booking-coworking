import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import type { ResourcesView } from "../utils/filters";

const ITEMS = [0, 1, 2, 3, 4, 5];

/** Placeholder in the shape of the current view, so the content doesn't jump in. */
export function ResourcesSkeleton({ view }: { view: ResourcesView }) {
  if (view === "list") {
    return (
      <Card aria-hidden className="gap-0 py-0">
        <ul className="divide-y">
          {ITEMS.map((i) => (
            <li key={i} className="flex flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3">
              <div className="grid min-w-40 flex-1 gap-1.5 sm:flex-none sm:basis-56">
                <Skeleton className="h-4 w-28" />
                <Skeleton className="h-4 w-36" />
              </div>
              <div className="flex flex-1 gap-1">
                <Skeleton className="h-5 w-16 rounded-full" />
                <Skeleton className="h-5 w-14 rounded-full" />
              </div>
              <Skeleton className="ml-auto h-8 w-28 rounded-lg" />
            </li>
          ))}
        </ul>
      </Card>
    );
  }

  return (
    <div aria-hidden className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {ITEMS.map((i) => (
        <Card key={i} className="gap-3 px-4">
          <Skeleton className="h-20 rounded-lg" />
          <div className="grid gap-1.5">
            <Skeleton className="h-5 w-24" />
            <Skeleton className="h-4 w-32" />
          </div>
          <div className="flex gap-1">
            <Skeleton className="h-5 w-16 rounded-full" />
            <Skeleton className="h-5 w-14 rounded-full" />
          </div>
          <Skeleton className="h-8 w-28 rounded-lg" />
        </Card>
      ))}
    </div>
  );
}
