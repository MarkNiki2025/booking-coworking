import { notFound } from "next/navigation";
import { use } from "react";
import { hasLocale } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import { routing } from "@/i18n/routing";
import { BookingsPage } from "@/pages/bookings/page";

// AppShell (client auth guard) renders children only after the session loads
// in the browser, so the server-side validation render never reaches this page
export const instant = false;

export default function BookingsRoute({ params }: PageProps<"/[locale]/bookings">) {
  const { locale } = use(params);
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);

  return <BookingsPage />;
}
