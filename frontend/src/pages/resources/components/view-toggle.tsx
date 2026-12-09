"use client";

import { LayoutGrid, List } from "lucide-react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import type { ResourcesView } from "../utils/filters";

interface ViewToggleProps {
  value: ResourcesView;
  onChange: (view: ResourcesView) => void;
}

/** "Cards | List" segmented control. */
export function ViewToggle({ value, onChange }: ViewToggleProps) {
  const t = useTranslations("Resources");
  const options = [
    { view: "cards", label: t("viewCards"), Icon: LayoutGrid },
    { view: "list", label: t("viewList"), Icon: List },
  ] as const;

  return (
    <div
      role="group"
      aria-label={t("viewLabel")}
      className="inline-flex shrink-0 items-center gap-0.5 rounded-lg border bg-background p-0.5 dark:bg-input/30"
    >
      {options.map(({ view, label, Icon }) => {
        const active = value === view;
        return (
          <Button
            key={view}
            variant={active ? "secondary" : "ghost"}
            size="sm"
            aria-pressed={active}
            onClick={() => onChange(view)}
            className={active ? "" : "text-muted-foreground"}
          >
            <Icon aria-hidden />
            {label}
          </Button>
        );
      })}
    </div>
  );
}
