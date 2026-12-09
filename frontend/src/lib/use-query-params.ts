"use client";

import { useSearchParams } from "next/navigation";
import { useCallback } from "react";
import { usePathname, useRouter } from "@/i18n/navigation";

export type QueryUpdate = Record<string, string | number | null | undefined>;

/**
 * Screen state kept in the URL (filters, page, view mode, selected date…),
 * so it survives a reload, works with Back and can be shared as a link.
 */
export function useQueryParams() {
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const router = useRouter();

  const get = useCallback((key: string) => searchParams?.get(key) ?? null, [searchParams]);

  /** Merges `updates` into the URL; null, undefined or "" removes a key. */
  const set = useCallback(
    (updates: QueryUpdate, { push = false }: { push?: boolean } = {}) => {
      const next = new URLSearchParams(searchParams?.toString());
      for (const [key, value] of Object.entries(updates)) {
        if (value === null || value === undefined || value === "") next.delete(key);
        else next.set(key, String(value));
      }
      const query = next.toString();
      const href = query ? `${pathname}?${query}` : pathname;
      // replace by default: typing in a filter should not create a history entry per letter
      if (push) router.push(href, { scroll: false });
      else router.replace(href, { scroll: false });
    },
    [pathname, router, searchParams],
  );

  return { params: searchParams, get, set };
}

/** Positive integer from the URL, e.g. ?page=2; falls back for anything else */
export function intParam(value: string | null, fallback: number): number {
  const n = Number(value);
  return Number.isInteger(n) && n > 0 ? n : fallback;
}
