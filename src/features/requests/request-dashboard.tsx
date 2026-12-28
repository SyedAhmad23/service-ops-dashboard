"use client";

import { useSearchParams } from "next/navigation";
import { ErrorNotice } from "@/components/error-notice";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/cn";
import type { RequestListResponse } from "@/shared/service-request";
import { ListPagination } from "./list-pagination";
import { changeListQuery, clearFilters, readListQuery } from "./list-query";
import { useRequestList } from "./queries";
import { RequestCards } from "./request-cards";
import { RequestSearch } from "./request-search";
import { RequestTable } from "./request-table";
import { StatusCounts } from "./status-counts";

export function RequestDashboard() {
  const query = readListQuery(useSearchParams());
  const { data, isPending, isError, isFetching, isPlaceholderData, refetch } =
    useRequestList(query);
  const isFiltered = query.search !== "" || query.status !== undefined;

  return (
    <div className="space-y-4">
      <h1 className="text-lg font-semibold">Requests</h1>
      <StatusCounts counts={data?.counts} isLoading={isPending} selected={query.status} />

      <div className="flex flex-wrap items-center gap-3">
        <RequestSearch search={query.search} />
        {isFiltered && (
          <Button variant="ghost" onClick={clearFilters}>
            Clear filters
          </Button>
        )}
        <p role="status" className="sr-only">
          {data && !isPlaceholderData && `${data.pagination.totalItems} requests found`}
        </p>
      </div>

      {isError && (
        <ErrorNotice
          message="Couldn't load requests. Try again."
          onRetry={() => refetch()}
          isRetrying={isFetching}
        />
      )}

      {(isPending || (data && data.items.length > 0)) && (
        <div
          aria-busy={isPending || isPlaceholderData}
          className={cn(
            "rounded border border-line bg-surface transition-opacity",
            isPlaceholderData && "opacity-60",
          )}
        >
          <div className="hidden md:block">
            <RequestTable requests={data?.items} query={query} />
          </div>
          <div className="md:hidden">
            <RequestCards requests={data?.items} query={query} />
          </div>
        </div>
      )}

      {data?.items.length === 0 && <EmptyList data={data} />}
      {data && data.items.length > 0 && <ListPagination pagination={data.pagination} />}
    </div>
  );
}

function EmptyList({ data }: { data: RequestListResponse }) {
  const hasRequests = Object.values(data.counts).some((count) => count > 0);
  const isPastLastPage = data.pagination.totalItems > 0;

  return (
    <div className="flex flex-col items-center gap-3 rounded border border-line bg-surface px-4 py-12 text-center">
      {isPastLastPage ? (
        <>
          <p>There is nothing on this page.</p>
          <Button variant="outline" onClick={() => changeListQuery({ page: 1 })}>
            Go to page 1
          </Button>
        </>
      ) : hasRequests ? (
        <>
          <p>No requests match your search or filter.</p>
          <Button variant="outline" onClick={clearFilters}>
            Clear filters
          </Button>
        </>
      ) : (
        <p>There are no requests yet.</p>
      )}
    </div>
  );
}
