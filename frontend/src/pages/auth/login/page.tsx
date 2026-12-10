import { notFound } from "next/navigation";
import { hasLocale } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import { routing } from "@/i18n/routing";
import { LoginForm } from "./components/login-form";

/**
 * Reads the locale from the route params, so it must render inside <Suspense>
 * (see app/[locale]/(auth)/login/page.tsx): with Cache Components, awaiting params
 * outside a boundary would block the whole route.
 */
export async function LoginPage({ params }: { params: PageProps<"/[locale]/login">["params"] }) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);

  return <LoginForm />;
}
