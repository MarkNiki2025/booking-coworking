import { use } from "react";
import { notFound } from "next/navigation";
import { hasLocale } from "next-intl";
import { redirect } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { ROUTES } from "@/lib/routes";

// "/" has no page of its own: the app starts at the dashboard
export default function RootPage({ params }: PageProps<"/[locale]">) {
  const { locale } = use(params);
  if (!hasLocale(routing.locales, locale)) notFound();
  redirect({ href: ROUTES.dashboard, locale });
}
