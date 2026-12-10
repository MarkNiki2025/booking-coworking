import { getTranslations } from "next-intl/server";
import type { NavItem } from "./nav-items";

/** Temporary content for sections that are built in the next steps. */
export async function PagePlaceholder({ titleKey }: { titleKey: NavItem["labelKey"] }) {
  const t = await getTranslations("Nav");
  return <h1 className="text-2xl font-semibold">{t(titleKey)}</h1>;
}
