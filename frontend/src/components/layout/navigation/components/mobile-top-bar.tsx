"use client";

import { LogOut } from "lucide-react";
import { useTranslations } from "next-intl";
import { LocaleSwitcher } from "@/components/locale-switcher";
import { ThemeToggle } from "@/components/theme/theme-toggle";

export function MobileTopBar({ onLogout }: { onLogout: () => void }) {
  const t = useTranslations("Nav");
  return (
    <header className="sticky top-0 z-20 flex items-center justify-between bg-sidebar px-4 py-3 text-sidebar-foreground md:hidden">
      <span className="font-semibold text-sidebar-accent-foreground">
        <span aria-hidden>◆</span> CoWork
      </span>
      <div className="flex items-center gap-3">
        <ThemeToggle />
        <LocaleSwitcher />
        <button type="button" onClick={onLogout} aria-label={t("logout")} className="opacity-80 hover:opacity-100">
          <LogOut className="size-4" aria-hidden />
        </button>
      </div>
    </header>
  );
}
