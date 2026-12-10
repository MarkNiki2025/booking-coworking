import { useTranslations } from "next-intl";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

/** Same shape as the booking cards, so the list doesn't jump in. */
export function BookingsSkeleton() {
  const tCommon = useTranslations("Common");

  return (
    <div className="grid gap-3">
      <p role="status" className="sr-only">
        {tCommon("loading")}
      </p>
      {[0, 1, 2].map((i) => (
        <Card key={i} aria-hidden className="flex-row items-center justify-between gap-3 px-4">
          <div className="grid gap-2">
            <Skeleton className="h-5 w-32" />
            <Skeleton className="h-4 w-28" />
          </div>
          <Skeleton className="h-8 w-24" />
        </Card>
      ))}
    </div>
  );
}
