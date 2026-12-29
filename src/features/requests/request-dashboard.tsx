"use client";

import { XIcon } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useRef } from "react";
import { ErrorNotice } from "@/components/error-notice";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/cn";
import type { RequestListResponse } from "@/shared/service-request";
import { ExportButton } from "./export-button";
import { ListPagination } from "./list-pagination";
import { changeListQuery, clearFilters, readListQuery } from "./list-query";
import { useRequestList } from "./queries";
import { RequestCards } from "./request-cards";
import { RequestSearch } from "./request-search";
import { RequestTable } from "./request-table";
import { StatusCounts } from "./status-counts";

export function RequestDashboard() {
  const headingRef = useRef<HTMLHeadingElement>(null);
  const query = readListQuery(useSearchParams());
  const { data, isPending, isError, isFetching, isPlaceholderData, refetch } =
    useRequestList(query);
  const isFiltered = query.search !== "" || query.status !== undefined;

  // The buttons that call these disappear afterwards, so focus moves to the heading.
  function clearAll() {
    clearFilters();
    headingRef.current?.focus();
  }

  function goToFirstPage() {
    changeListQuery({ page: 1 });
    headingRef.current?.focus();
  }

  return (
    <div className="space-y-5">
      <h1 ref={headingRef} tabIndex={-1} className="text-2xl font-semibold tracking-tight">
        Requests
      </h1>
      <StatusCounts counts={data?.counts} isLoading={isPending} selected={query.status} />

      {isError && (
        <ErrorNotice
          message="Couldn't load requests. Try again."
          onRetry={() => refetch()}
          isRetrying={isFetching}
          focusAfterwards={headingRef}
        />
      )}

      <Card>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2 px-4 py-3 md:px-2.5 lg:px-4">
          <RequestSearch search={query.search} />
          {isFiltered && (
            <Button variant="ghost" onClick={clearAll}>
              <XIcon />
              Clear filters
            </Button>
          )}
          <p role="status" className="text-muted-foreground tabular-nums sm:ml-auto">
            {data &&
              !isPlaceholderData &&
              `${data.pagination.totalItems} ${data.pagination.totalItems === 1 ? "request" : "requests"}`}
          </p>
          <ExportButton query={query} isListEmpty={data?.pagination.totalItems === 0} />
        </div>

        {(isPending || (data && data.items.length > 0)) && (
          <div
            aria-busy={isPending || isPlaceholderData}
            className={cn("transition-opacity", isPlaceholderData && "opacity-60")}
          >
            <div className="hidden md:block">
              <RequestTable requests={data?.items} query={query} />
            </div>
            <div className="md:hidden">
              <RequestCards requests={data?.items} query={query} />
            </div>
          </div>
        )}

        {data?.items.length === 0 && (
          <EmptyList data={data} onClearFilters={clearAll} onGoToFirstPage={goToFirstPage} />
        )}
        {data && data.items.length > 0 && (
          <ListPagination pagination={data.pagination} selectedPageSize={query.pageSize} />
        )}
      </Card>
    </div>
  );
}

type EmptyListProps = {
  data: RequestListResponse;
  onClearFilters: () => void;
  onGoToFirstPage: () => void;
};

function EmptyList({ data, onClearFilters, onGoToFirstPage }: EmptyListProps) {
  const hasRequests = Object.values(data.counts).some((count) => count > 0);
  const isPastLastPage = data.pagination.totalItems > 0;

  return (
    <div className="flex flex-col items-center gap-3 border-t border-border px-4 py-16 text-center">
      {isPastLastPage ? (
        <>
          <p>There is nothing on this page.</p>
          <Button variant="outline" onClick={onGoToFirstPage}>
            Go to page 1
          </Button>
        </>
      ) : hasRequests ? (
        <>
          <p>No requests match your search or filter.</p>
          <Button variant="outline" onClick={onClearFilters}>
            Clear filters
          </Button>
        </>
      ) : (
        <p>There are no requests yet.</p>
      )}
    </div>
  );
}
