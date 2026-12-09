import { routing } from "@/i18n/routing";
import messages from "../messages/uk.json";

// Type-safe locales and translation keys: t("Nav.typo") becomes a TS error
declare module "next-intl" {
  interface AppConfig {
    Locale: (typeof routing.locales)[number];
    Messages: typeof messages;
  }
}
