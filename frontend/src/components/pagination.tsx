"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";

interface PaginationProps {
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  className?: string;
}

/** 1 … 4 5 [6] 7 8 … 20: first, last and two pages around the current one */
function visiblePages(page: number, total: number): (number | "gap")[] {
  const pages = new Set([1, total, page - 2, page - 1, page, page + 1, page + 2]);
  const sorted = [...pages].filter((p) => p >= 1 && p <= total).sort((a, b) => a - b);
  const result: (number | "gap")[] = [];
  sorted.forEach((p, i) => {
    if (i > 0 && p - sorted[i - 1] > 1) result.push("gap");
    result.push(p);
  });
  return result;
}

/** "‹ 1 2 ›" pager; hidden when everything fits on one page. */
export function Pagination({ page, totalPages, onPageChange, className }: PaginationProps) {
  const t = useTranslations("Common");
  if (totalPages <= 1) return null;

  return (
    <nav aria-label={t("pagination")} className={`flex items-center gap-1 ${className ?? ""}`}>
      <Button
        variant="ghost"
        size="icon-sm"
        onClick={() => onPageChange(page - 1)}
        disabled={page <= 1}
        aria-label={t("previousPage")}
      >
        <ChevronLeft aria-hidden />
      </Button>
      {visiblePages(page, totalPages).map((p, i) =>
        p === "gap" ? (
          <span key={`gap-${i}`} aria-hidden className="px-1 text-sm text-muted-foreground">
            …
          </span>
        ) : (
          <Button
            key={p}
            variant={p === page ? "secondary" : "ghost"}
            size="icon-sm"
            onClick={() => onPageChange(p)}
            aria-label={t("pageN", { page: p })}
            aria-current={p === page ? "page" : undefined}
            className="tabular-nums"
          >
            {p}
          </Button>
        ),
      )}
      <Button
        variant="ghost"
        size="icon-sm"
        onClick={() => onPageChange(page + 1)}
        disabled={page >= totalPages}
        aria-label={t("nextPage")}
      >
        <ChevronRight aria-hidden />
      </Button>
    </nav>
  );
}
