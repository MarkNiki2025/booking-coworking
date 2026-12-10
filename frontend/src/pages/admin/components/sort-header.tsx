"use client";

import { ArrowDown, ArrowUp, ArrowUpDown } from "lucide-react";
import type { ReactNode } from "react";
import { TableHead } from "@/components/ui/table";
import type { SortOrder } from "../hooks/use-admin-params";

interface SortHeaderProps {
  children: ReactNode;
  /** Sort order when this column is the active one, otherwise null */
  order: SortOrder | null;
  onSort: () => void;
  className?: string;
}

/** Column header that sorts on click; aria-sort tells screen readers the current order. */
export function SortHeader({ children, order, onSort, className }: SortHeaderProps) {
  const Icon = order === "asc" ? ArrowUp : order === "desc" ? ArrowDown : ArrowUpDown;

  return (
    <TableHead
      aria-sort={order === "asc" ? "ascending" : order === "desc" ? "descending" : "none"}
      className={`h-12 ${className ?? ""}`}
    >
      <button
        type="button"
        onClick={onSort}
        className="-mx-1 flex items-center gap-1 rounded-md px-1 font-bold outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        {children}
        <Icon className={`size-4 ${order ? "" : "text-muted-foreground"}`} aria-hidden />
      </button>
    </TableHead>
  );
}
