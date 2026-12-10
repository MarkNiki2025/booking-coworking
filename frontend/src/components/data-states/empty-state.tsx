import type { ReactNode } from "react";
import { Card } from "@/components/ui/card";

interface EmptyStateProps {
  title: string;
  description?: string;
  /** Usually a Button or Link that leads to the first action */
  action?: ReactNode;
  className?: string;
}

/** Nothing to show yet: a short explanation and what to do next. */
export function EmptyState({ title, description, action, className }: EmptyStateProps) {
  return (
    <Card className={`items-start gap-3 px-4 ${className ?? ""}`}>
      <h2 className="text-base font-semibold">{title}</h2>
      {description && <p className="text-sm text-muted-foreground">{description}</p>}
      {action}
    </Card>
  );
}
