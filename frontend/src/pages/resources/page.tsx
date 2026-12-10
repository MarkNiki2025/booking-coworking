"use client";

import { useEffect } from "react";
import { useTranslations } from "next-intl";
import { Pagination } from "@/components/pagination";
import { EmptyState } from "@/components/data-states/empty-state";
import { ErrorState } from "@/components/data-states/error-state";
import { Button } from "@/components/ui/button";
import { useRooms } from "@/entities/room/hooks/use-rooms";
import { FiltersBar } from "./components/filters-bar";
import { ResourcesSkeleton } from "./components/resources-skeleton";
import { RoomResults } from "./components/room-results";
import { ViewToggle } from "./components/view-toggle";
import { useResourceFilters } from "./hooks/use-resource-filters";
import { PAGE_SIZE } from "./utils/filters";

/** Room catalog: combined filters, cards or list view, pager. All state lives in the URL. */
export function ResourcesPage() {
  const t = useTranslations("Resources");
  const { filters, page, view, hasFilters, setFilters, resetFilters, setPage, setView } =
    useResourceFilters();

  // Only active rooms come back here: includeInactive is for the admin page
  const { data, error, isLoading, reload } = useRooms({
    search: filters.search || undefined,
    type: filters.type,
    minCapacity: filters.minCapacity,
    equipment: filters.equipment.length > 0 ? filters.equipment : undefined,
    page,
    pageSize: PAGE_SIZE,
  });

  // A shared link or a narrower filter can point past the last page: go to the last one
  const totalPages = data?.totalPages ?? 0;
  useEffect(() => {
    if (!isLoading && totalPages > 0 && page > totalPages) setPage(totalPages, { push: false });
  }, [isLoading, page, totalPages, setPage]);

  function renderContent() {
    if (error) return <ErrorState error={error} onRetry={reload} isRetrying={isLoading} />;
    if (!data) return <ResourcesSkeleton view={view} />;

    if (data.items.length === 0) {
      return hasFilters ? (
        <EmptyState
          title={t("emptyFiltered")}
          description={t("emptyFilteredHint")}
          action={
            <Button variant="outline" onClick={resetFilters}>
              {t("resetFilters")}
            </Button>
          }
        />
      ) : (
        <EmptyState title={t("empty")} description={t("emptyHint")} />
      );
    }

    return (
      // Old results stay visible but dimmed while the new filters are loading
      <div
        aria-busy={isLoading}
        className={`grid gap-4 transition-opacity ${isLoading ? "opacity-60" : ""}`}
      >
        <RoomResults rooms={data.items} view={view} />
        <Pagination page={page} totalPages={data.totalPages} onPageChange={setPage} />
      </div>
    );
  }

  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-xl font-semibold">{t("title")}</h1>
        <ViewToggle value={view} onChange={setView} />
      </div>

      <FiltersBar
        filters={filters}
        hasFilters={hasFilters}
        onChange={setFilters}
        onReset={resetFilters}
      />

      {/* Announces the result count after filtering, without moving focus */}
      <p aria-live="polite" className="sr-only">
        {data && !isLoading && !error ? t("found", { count: data.total }) : ""}
      </p>

      {renderContent()}
    </div>
  );
}
