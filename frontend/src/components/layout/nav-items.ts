import { BookMarked, CalendarDays, DoorOpen, LayoutGrid, ShieldCheck, type LucideIcon } from "lucide-react";
import { ROUTES } from "@/lib/routes";

export interface NavItem {
  href: string;
  /** Key in the Nav namespace of the translations */
  labelKey: "dashboard" | "resources" | "schedule" | "bookings" | "admin";
  icon: LucideIcon;
}

export const NAV_ITEMS: NavItem[] = [
  { href: ROUTES.dashboard, labelKey: "dashboard", icon: LayoutGrid },
  { href: ROUTES.resources, labelKey: "resources", icon: DoorOpen },
  { href: ROUTES.schedule, labelKey: "schedule", icon: CalendarDays },
  { href: ROUTES.bookings, labelKey: "bookings", icon: BookMarked },
];

/** Shown only to admins */
export const ADMIN_NAV_ITEM: NavItem = { href: ROUTES.admin, labelKey: "admin", icon: ShieldCheck };

/** "/resources" is active on "/resources" and on nested pages like "/resources/123" */
export function isActive(pathname: string, href: string): boolean {
  return pathname === href || pathname.startsWith(`${href}/`);
}
