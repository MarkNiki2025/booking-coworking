"use client";

import { useAuthStore } from "@/entities/user/store/store";
import { ADMIN_NAV_ITEM, NAV_ITEMS, type NavItem } from "../utils/nav-items";

export function useNavItems(): NavItem[] {
  const isAdmin = useAuthStore((s) => s.user?.role === "ADMIN");
  return isAdmin ? [...NAV_ITEMS, ADMIN_NAV_ITEM] : NAV_ITEMS;
}
