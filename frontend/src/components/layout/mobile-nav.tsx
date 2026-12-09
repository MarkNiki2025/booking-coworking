"use client";

import { LogOut } from "lucide-react";
import { useTranslations } from "next-intl";
import { LocaleSwitcher } from "@/components/locale-switcher";
import { Link, usePathname } from "@/i18n/navigation";
import { isActive } from "./nav-items";
import { ThemeToggle } from "./theme-toggle";
import { useNavItems } from "./use-nav-items";

/** Small screens: compact top bar + tab bar at the bottom instead of the sidebar. */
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

export function MobileTabBar() {
  const t = useTranslations("Nav");
  const pathname = usePathname();
  const items = useNavItems();

  return (
    <nav
      aria-label={t("label")}
      className="fixed inset-x-0 bottom-0 z-20 flex border-t border-sidebar-border bg-sidebar pb-[env(safe-area-inset-bottom)] text-sidebar-foreground md:hidden"
    >
      {items.map(({ href, labelKey, icon: Icon }) => {
        const active = isActive(pathname, href);
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className={`flex flex-1 flex-col items-center gap-1 py-2 text-xs ${
              active ? "text-sidebar-primary-foreground" : "opacity-70"
            }`}
          >
            <span className={`rounded-lg px-3 py-1 ${active ? "bg-sidebar-primary" : ""}`}>
              <Icon className="size-5" aria-hidden />
            </span>
            {t(labelKey)}
          </Link>
        );
      })}
    </nav>
  );
}
