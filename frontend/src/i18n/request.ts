import { hasLocale } from "next-intl";
import { getRequestConfig } from "next-intl/server";
import { routing } from "./routing";

export default getRequestConfig(async ({ requestLocale }) => {
  const requested = await requestLocale;
  const locale = hasLocale(routing.locales, requested)
    ? requested
    : routing.defaultLocale;

  return {
    locale,
    // Booking rules use Kyiv time, so dates are formatted in the same zone
    timeZone: "Europe/Kyiv",
    messages: (await import(`../../messages/${locale}.json`)).default,
  };
});
