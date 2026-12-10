"use client";

import { useTranslations } from "next-intl";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

interface TableSkeletonProps {
  /** Header texts, so the loading table has the same columns as the real one */
  columns: string[];
  rows?: number;
}

/** Table-shaped placeholder while the first page loads. */
export function TableSkeleton({ columns, rows = 5 }: TableSkeletonProps) {
  const tc = useTranslations("Common");

  return (
    <div role="status" aria-live="polite">
      <span className="sr-only">{tc("loading")}</span>
      <Table aria-hidden>
        <TableHeader>
          <TableRow className="hover:bg-transparent">
            {columns.map((column, i) => (
              <TableHead key={i} className="h-12">
                {column}
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {Array.from({ length: rows }, (_, row) => (
            <TableRow key={row} className="hover:bg-transparent">
              {columns.map((_, i) => (
                <TableCell key={i} className="py-4">
                  <Skeleton className={`h-4 ${i === 0 ? "w-32" : "w-16"}`} />
                </TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
