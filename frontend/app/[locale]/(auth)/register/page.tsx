import type { Metadata } from "next";
import { Suspense } from "react";
import { hasLocale } from "next-intl";
import { getTranslations } from "next-intl/server";
import { AuthFormSkeleton } from "@/pages/auth/components/auth-form-skeleton";
import { RegisterPage } from "@/pages/auth/register/page";
import { routing } from "@/i18n/routing";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/register">): Promise<Metadata> {
  // Cached per locale: the values are known for both locales from generateStaticParams,
  // so metadata is prerendered instead of blocking the route (Next 16 Cache Components)
  "use cache";
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) return {};
  const t = await getTranslations({ locale, namespace: "Auth" });
  return { title: t("registerTitle") };
}

export default function RegisterRoute({ params }: PageProps<"/[locale]/register">) {
  return (
    <Suspense fallback={<AuthFormSkeleton fields={3} />}>
      <RegisterPage params={params} />
    </Suspense>
  );
}
