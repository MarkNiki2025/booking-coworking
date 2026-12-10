"use client";

import { LogOut } from "lucide-react";
import { useTranslations } from "next-intl";
import { LocaleSwitcher } from "@/components/locale-switcher";
import { Link, usePathname } from "@/i18n/navigation";
import { ROUTES } from "@/lib/routes";
import { isActive } from "../utils/nav-items";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { useNavItems } from "../hooks/use-nav-items";

/** Desktop navigation on the left. Hidden on small screens, where MobileNav takes over. */
export function AppSidebar({ onLogout }: { onLogout: () => void }) {
  const t = useTranslations("Nav");
  const pathname = usePathname();
  const items = useNavItems();

  return (
    <aside className="sticky top-0 hidden h-screen w-60 shrink-0 flex-col bg-sidebar px-3 py-5 text-sidebar-foreground md:flex">
      <Link href={ROUTES.dashboard} className="mb-6 flex items-center gap-2 px-3 text-lg font-semibold text-sidebar-accent-foreground">
        <span aria-hidden>◆</span> CoWork
      </Link>

      <nav aria-label={t("label")} className="flex flex-col gap-1">
        {items.map(({ href, labelKey }) => {
          const active = isActive(pathname, href);
          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? "page" : undefined}
              className={
                active
                  ? "rounded-xl bg-sidebar-primary px-3 py-2.5 font-medium text-sidebar-primary-foreground"
                  : "rounded-xl px-3 py-2.5 transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sidebar-ring"
              }
            >
              {t(labelKey)}
            </Link>
          );
        })}
      </nav>

      <div className="mt-4 flex items-center gap-2 px-3 text-sm">
        <ThemeToggle className="opacity-90" />
        <span aria-hidden className="opacity-60">·</span>
        <LocaleSwitcher />
      </div>

      <button
        type="button"
        onClick={onLogout}
        className="mt-auto flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm opacity-80 transition hover:bg-sidebar-accent hover:opacity-100"
      >
        <LogOut className="size-4" aria-hidden />
        {t("logout")}
      </button>
    </aside>
  );
}
