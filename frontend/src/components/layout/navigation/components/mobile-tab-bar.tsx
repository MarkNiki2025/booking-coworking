"use client";

import { useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import { useNavItems } from "../hooks/use-nav-items";
import { isActive } from "../utils/nav-items";

/** Small screens: tab bar at the bottom instead of the sidebar. */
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
