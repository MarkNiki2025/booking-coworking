import { notFound } from "next/navigation";
import { hasLocale } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import { routing } from "@/i18n/routing";
import { RegisterForm } from "./components/register-form";

/**
 * Reads the locale from the route params, so it must render inside <Suspense>
 * (see app/[locale]/(auth)/register/page.tsx): with Cache Components, awaiting params
 * outside a boundary would block the whole route.
 */
export async function RegisterPage({ params }: { params: PageProps<"/[locale]/register">["params"] }) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);

  return <RegisterForm />;
}
