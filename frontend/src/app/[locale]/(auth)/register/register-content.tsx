import { notFound } from "next/navigation";
import { hasLocale } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import { RegisterForm } from "@/components/auth/register-form";
import { routing } from "@/i18n/routing";

export async function RegisterContent({
  params,
}: {
  params: PageProps<"/[locale]/register">["params"];
}) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);

  return <RegisterForm />;
}
