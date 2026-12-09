import { notFound } from "next/navigation";
import { hasLocale } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import { LoginPage } from "@/pages/auth/login/page";
import { routing } from "@/i18n/routing";

export async function LoginContent({ params }: { params: PageProps<"/[locale]/login">["params"] }) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);

  return <LoginPage />;
}
