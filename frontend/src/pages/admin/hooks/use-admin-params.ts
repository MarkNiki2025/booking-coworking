"use client";

import { useLocale } from "next-intl";
import type { BookingTab } from "@/entities/booking/types";
import type { RoomSortField } from "@/entities/room/types";
import { intParam, useQueryParams } from "@/lib/hooks/use-query-params";

export type AdminTab = "rooms" | "bookings";
/** Column the user sorts by; "name" maps to nameUk or nameEn by locale */
export type SortColumn = "name" | "capacity";
export type SortOrder = "asc" | "desc";

const BOOKING_TABS: readonly BookingTab[] = ["upcoming", "past", "cancelled"];

/**
 * Admin screen state in the URL:
 * ?tab=rooms|bookings&edit=<roomId>|new&sortBy=nameUk|nameEn|capacity&sortOrder=asc|desc&page=2&btab=upcoming
 */
export function useAdminParams() {
  const locale = useLocale();
  const { get, set } = useQueryParams();

  const tab: AdminTab = get("tab") === "bookings" ? "bookings" : "rooms";
  const edit = get("edit");
  const page = intParam(get("page"), 1);
  const sortColumn: SortColumn = get("sortBy") === "capacity" ? "capacity" : "name";
  const sortOrder: SortOrder = get("sortOrder") === "desc" ? "desc" : "asc";
  const rawBtab = get("btab");
  const bookingTab: BookingTab = BOOKING_TABS.find((t) => t === rawBtab) ?? "upcoming";

  // A shared ?sortBy=nameEn link still sorts by the name the reader sees
  const nameField: RoomSortField = locale === "uk" ? "nameUk" : "nameEn";
  const sortBy: RoomSortField = sortColumn === "capacity" ? "capacity" : nameField;

  return {
    tab,
    edit,
    page,
    sortColumn,
    sortBy,
    sortOrder,
    bookingTab,

    // Tabs get a history entry so Back returns to the previous tab
    setTab: (next: AdminTab) =>
      set({ tab: next === "rooms" ? null : next, page: null, edit: null }, { push: true }),
    openEdit: (id: string) => set({ edit: id }),
    closeEdit: () => set({ edit: null }),
    setPage: (next: number) => set({ page: next > 1 ? next : null }),
    toggleSort: (column: SortColumn) => {
      const order: SortOrder = column === sortColumn && sortOrder === "asc" ? "desc" : "asc";
      set({
        sortBy: column === "capacity" ? "capacity" : nameField,
        sortOrder: order,
        page: null,
      });
    },
    setBookingTab: (next: BookingTab) =>
      set({ btab: next === "upcoming" ? null : next, page: null }),
  };
}

export type AdminParams = ReturnType<typeof useAdminParams>;
