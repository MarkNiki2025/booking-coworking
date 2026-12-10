import { Card } from "@/components/ui/card";

function Bar({ className }: { className: string }) {
  return <div className={`animate-pulse rounded-md bg-muted ${className}`} />;
}

/** Same layout as the loaded dashboard, so the content doesn't jump in. */
export function DashboardSkeleton() {
  return (
    <div aria-hidden className="grid gap-4">
      <div className="grid gap-4 sm:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <Card key={i} className="gap-3 px-4">
            <Bar className="h-4 w-28" />
            <Bar className="h-8 w-16" />
            <Bar className="h-4 w-36" />
          </Card>
        ))}
      </div>
      <div className="grid gap-4 lg:grid-cols-5">
        <Card className="px-4 lg:col-span-3">
          <Bar className="h-5 w-48" />
          <Bar className="h-44 w-full" />
        </Card>
        <Card className="gap-4 px-4 lg:col-span-2">
          <Bar className="h-5 w-32" />
          {[0, 1, 2].map((i) => (
            <div key={i} className="grid gap-1.5">
              <Bar className="h-4 w-24" />
              <Bar className="h-4 w-36" />
            </div>
          ))}
        </Card>
      </div>
    </div>
  );
}
