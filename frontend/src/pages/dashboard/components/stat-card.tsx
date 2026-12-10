import { Card } from "@/components/ui/card";

interface StatCardProps {
  label: string;
  value: string;
  hint: string;
}

/** One headline number with a short explanation under it. */
export function StatCard({ label, value, hint }: StatCardProps) {
  return (
    <Card className="gap-2 px-4">
      <p className="text-sm text-muted-foreground">{label}</p>
      <p className="text-3xl font-semibold tabular-nums">{value}</p>
      <p className="text-sm text-muted-foreground">{hint}</p>
    </Card>
  );
}
