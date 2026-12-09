import { defineRouting } from "next-intl/routing";

export const routing = defineRouting({
  locales: ["uk", "en"],
  defaultLocale: "uk",
  // Ukrainian URLs have no prefix (/dashboard), English ones do (/en/dashboard)
  localePrefix: "as-needed",
});
