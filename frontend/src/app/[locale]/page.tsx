import { use } from "react";
import { notFound } from "next/navigation";
import { hasLocale, useTranslations } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import { LocaleSwitcher } from "@/components/locale-switcher";
import { routing } from "@/i18n/routing";

// Temporary start page to check that both languages work; replaced by /dashboard in stage 3
export default function HomePage({ params }: PageProps<"/[locale]">) {
  const { locale } = use(params);
  // Narrows `string` from the URL to "uk" | "en"
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);

  const t = useTranslations("HomePage");
  const nav = useTranslations("Nav");

  return (
    <main className="mx-auto flex w-full max-w-2xl flex-col gap-6 p-8">
      <div className="flex items-center justify-between">
        <span className="font-semibold">◆ CoWork</span>
        <LocaleSwitcher />
      </div>
      <h1 className="text-3xl font-bold">{t("title")}</h1>
      <p className="text-muted-foreground">{t("subtitle")}</p>
      <ul className="flex flex-wrap gap-3 text-sm">
        <li>{nav("dashboard")}</li>
        <li>{nav("resources")}</li>
        <li>{nav("schedule")}</li>
        <li>{nav("bookings")}</li>
      </ul>
    </main>
  );
}
