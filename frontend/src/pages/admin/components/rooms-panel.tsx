"use client";

import { Plus } from "lucide-react";
import { useTranslations } from "next-intl";
import { useEffect, useMemo } from "react";
import { Pagination } from "@/components/pagination";
import { EmptyState } from "@/components/data-states/empty-state";
import { ErrorState } from "@/components/data-states/error-state";
import { Button } from "@/components/ui/button";
import { useRooms } from "@/entities/room/hooks/use-rooms";
import type { AdminParams } from "../hooks/use-admin-params";
import { RoomSheet } from "./room-sheet";
import { RoomsTable } from "./rooms-table";
import { TableSkeleton } from "./table-skeleton";

const PAGE_SIZE = 20;

/** Rooms list (full width) with the add / edit sheet. */
export function RoomsPanel({ params }: { params: AdminParams }) {
  const t = useTranslations("Admin");
  const { page, sortBy, sortOrder, edit } = params;

  const query = useMemo(
    () => ({ page, pageSize: PAGE_SIZE, includeInactive: true, sortBy, sortOrder }),
    [page, sortBy, sortOrder],
  );
  const { data, error, isLoading, reload } = useRooms(query);
  const rooms = data?.items ?? [];

  // A stale ?page link (or a filter change elsewhere) can point past the last page
  const { setPage } = params;
  useEffect(() => {
    if (data && !isLoading && data.totalPages > 0 && page > data.totalPages) setPage(data.totalPages);
  }, [data, isLoading, page, setPage]);

  return (
    <section aria-labelledby="admin-rooms-title" className="rounded-xl border border-border/70 bg-card p-4 shadow-sm lg:p-6">
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 id="admin-rooms-title" className="text-base font-semibold">
          {t("title")}
        </h2>
        <Button onClick={() => params.openEdit("new")} size="lg">
          <Plus aria-hidden />
          {t("add")}
        </Button>
      </div>

      {error ? (
        <ErrorState error={error} onRetry={reload} isRetrying={isLoading} />
      ) : !data ? (
        <TableSkeleton
          columns={[t("name"), t("type"), t("capacity"), t("equipment"), t("status"), ""]}
        />
      ) : rooms.length === 0 ? (
        <EmptyState title={t("empty")} description={t("emptyHint")} />
      ) : (
        <div aria-busy={isLoading} className={isLoading ? "opacity-60 transition-opacity" : undefined}>
          <RoomsTable
            rooms={rooms}
            selectedId={edit}
            sortColumn={params.sortColumn}
            sortOrder={sortOrder}
            onSort={params.toggleSort}
            onEdit={params.openEdit}
          />
          <Pagination
            page={page}
            totalPages={data.totalPages}
            onPageChange={params.setPage}
            className="mt-4 justify-center"
          />
        </div>
      )}

      <RoomSheet
        edit={edit}
        rooms={rooms}
        roomsLoaded={data !== undefined}
        onClose={params.closeEdit}
        onSaved={() => {
          params.closeEdit();
          reload();
        }}
      />
    </section>
  );
}
