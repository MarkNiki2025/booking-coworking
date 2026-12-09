"use client";

import { Fragment, useTransition } from "react";
import { useLocale, useTranslations } from "next-intl";
import { usePathname, useRouter } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";

export function LocaleSwitcher() {
  const locale = useLocale();
  const t = useTranslations("LocaleSwitcher");
  const router = useRouter();
  const pathname = usePathname();
  const [isPending, startTransition] = useTransition();

  function switchTo(next: (typeof routing.locales)[number]) {
    // next-intl also updates the NEXT_LOCALE cookie, so the choice is remembered.
    // TODO (stage 4): keep search params (filters, date) when switching
    startTransition(() => router.replace(pathname, { locale: next }));
  }

  return (
    <div role="group" aria-label={t("label")} className="flex items-center gap-1 text-sm">
      {routing.locales.map((item, index) => (
        <Fragment key={item}>
          {index > 0 && <span aria-hidden="true">|</span>}
          <button
            type="button"
            onClick={() => switchTo(item)}
            disabled={isPending || item === locale}
            aria-current={item === locale ? "true" : undefined}
            className={
              item === locale
                ? "font-semibold"
                : "text-muted-foreground hover:text-foreground"
            }
          >
            {item.toUpperCase()}
          </button>
        </Fragment>
      ))}
    </div>
  );
}
