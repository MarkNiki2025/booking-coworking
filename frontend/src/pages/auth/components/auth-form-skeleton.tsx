import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";

function Bar({ className }: { className: string }) {
  return <div className={`animate-pulse rounded-md bg-muted ${className}`} />;
}

/** Same footprint as the login/register card, so the real form replaces it without a layout shift. */
export function AuthFormSkeleton({ fields }: { fields: number }) {
  return (
    <Card aria-hidden>
      <CardHeader className="gap-2">
        <Bar className="h-6 w-24" />
        <Bar className="h-4 w-56" />
      </CardHeader>
      <CardContent className="grid gap-4">
        {Array.from({ length: fields }, (_, i) => (
          <div key={i} className="grid gap-1.5">
            <Bar className="h-4 w-16" />
            <Bar className="h-8 w-full" />
          </div>
        ))}
      </CardContent>
      <CardFooter className="mt-6 flex flex-col gap-3">
        <Bar className="h-9 w-full" />
        <Bar className="h-4 w-40" />
      </CardFooter>
    </Card>
  );
}
