"use client";

import { Fragment, useTransition } from "react";
import { useLocale, useTranslations } from "next-intl";
import { usePathname, useRouter } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";

export function LocaleSwitcher({ className }: { className?: string }) {
  const locale = useLocale();
  const t = useTranslations("LocaleSwitcher");
  const router = useRouter();
  const pathname = usePathname();
  const [isPending, startTransition] = useTransition();

  function switchTo(next: (typeof routing.locales)[number]) {
    // next-intl also updates the NEXT_LOCALE cookie, so the choice is remembered.
    const query = Object.fromEntries(new URLSearchParams(window.location.search));
    // TODO (stage 4): keep search params (filters, date) when switching
    startTransition(() => router.replace({pathname,query}, { locale: next }));
  }

  return (
    <div role="group" aria-label={t("label")} className={`flex items-center gap-1 text-sm ${className ?? ""}`}>
      {routing.locales.map((item, index) => (
        <Fragment key={item}>
          {index > 0 && <span aria-hidden="true" className="opacity-60">|</span>}
          <button
            type="button"
            onClick={() => switchTo(item)}
            disabled={isPending || item === locale}
            aria-current={item === locale ? "true" : undefined}
            // Colors come from the parent, so it fits both light pages and the dark sidebar
            className={
              item === locale
                ? "font-semibold"
                : "opacity-60 transition-opacity hover:opacity-100"
            }
          >
            {item.toUpperCase()}
          </button>
        </Fragment>
      ))}
    </div>
  );
}
