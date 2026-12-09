"use client";

import { useTranslations } from "next-intl";

/** Text plus color, so the status doesn't rely on color alone. */
export function RoomStatusBadge({ isActive }: { isActive: boolean }) {
  const t = useTranslations("Admin");

  return isActive ? (
    <span className="rounded-full bg-emerald-50 px-3 py-1 text-sm text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400">
      {t("active")}
    </span>
  ) : (
    <span className="rounded-full bg-amber-50 px-3 py-1 text-sm text-amber-700 dark:bg-amber-950/40 dark:text-amber-400">
      {t("disabled")}
    </span>
  );
}
