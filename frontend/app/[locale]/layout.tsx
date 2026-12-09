import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { notFound } from "next/navigation";
import { hasLocale, NextIntlClientProvider } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import { ThemeScript } from "@/components/layout/theme-script";
import { routing } from "@/i18n/routing";
import "@/styles/globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin", "cyrillic"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin", "cyrillic"],
});

// The locale from the URL is needed at the very top (<html lang>, translations),
// so this layout can't be part of a URL-independent shell and is allowed to block.
export const instant = false;

// Pre-render every page for both locales
export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

// Static so it never depends on the URL; pages add their translated title via the template
export const metadata: Metadata = {
  title: {
    default: "CoWork",
    template: "%s · CoWork",
  },
};

export default async function LocaleLayout({
  children,
  params,
}: LayoutProps<"/[locale]">) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();

  // Lets next-intl read the locale from here instead of request headers (keeps pages static)
  setRequestLocale(locale);

  return (
    <html
      lang={locale}
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
      // The theme script adds "dark" before hydration, so the class may differ from the server
      suppressHydrationWarning
    >
      <head>
        <ThemeScript />
      </head>
      <body className="min-h-full flex flex-col">
        <NextIntlClientProvider>{children}</NextIntlClientProvider>
      </body>
    </html>
  );
}
