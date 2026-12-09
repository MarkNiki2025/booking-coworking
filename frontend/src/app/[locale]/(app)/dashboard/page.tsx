import { notFound } from "next/navigation";
import { use } from "react";
import { hasLocale } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import { PagePlaceholder } from "@/components/layout/page-placeholder";
import { routing } from "@/i18n/routing";

// AppShell (client auth guard) renders children only after the session loads
// in the browser, so the server-side validation render never reaches this page
export const instant = false;

// TODO: build the real page
export default function DashboardPage({ params }: PageProps<"/[locale]/dashboard">) {
  const { locale } = use(params);
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);

  return <PagePlaceholder titleKey="dashboard" />;
}
