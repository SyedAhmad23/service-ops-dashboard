import Link from "next/link";
import { RelativeTime } from "@/components/relative-time";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import {
  requestSortFieldSchema,
  type RequestListQuery,
  type RequestSortField,
  type ServiceRequest,
} from "@/shared/service-request";
import { changeListQuery } from "./list-query";
import { StatusBadge } from "./status-label";

const SORT_NAMES: Record<RequestSortField, string> = {
  id: "Request ID",
  customer: "Customer",
  provider: "Provider",
  status: "Status",
  createdAt: "Created",
  updatedAt: "Last updated",
};

const SORT_OPTIONS = requestSortFieldSchema.options.map((field) => ({
  value: field,
  label: SORT_NAMES[field],
}));

/** The phone version of the table: the same information and sorting, stacked. */
export function RequestCards({
  requests,
  query,
}: {
  requests: ServiceRequest[] | undefined;
  query: RequestListQuery;
}) {
  return (
    <>
      <div className="flex items-center gap-2 border-y border-border bg-muted px-4 py-2.5">
        <label
          htmlFor="request-sort"
          className="sr-only text-muted-foreground min-[360px]:not-sr-only"
        >
          Sort by
        </label>
        <Select
          id="request-sort"
          value={query.sort}
          options={SORT_OPTIONS}
          onChange={(sort) => changeListQuery({ sort })}
          className="min-w-0 flex-1"
        />
        <Button
          variant="outline"
          onClick={() => changeListQuery({ order: query.order === "asc" ? "desc" : "asc" })}
        >
          {query.order === "asc" ? "Ascending" : "Descending"}
        </Button>
      </div>
      <ul className="divide-y divide-border border-b border-border">
        {requests
          ? requests.map((request) => (
              <li key={request.id} className="relative space-y-1 px-4 py-2.5 active:bg-muted">
                <div className="flex items-center justify-between">
                  <Link
                    href={`/requests/${request.id}`}
                    className="font-semibold text-primary after:absolute after:inset-0"
                  >
                    {request.id}
                  </Link>
                  <StatusBadge status={request.status} />
                </div>
                <div className="flex justify-between gap-3">
                  <p className="truncate">{request.customer}</p>
                  <p className="shrink-0 text-muted-foreground">
                    <span className="sr-only">Provider: </span>
                    {request.providerName ?? "Not assigned"}
                  </p>
                </div>
                <p className="text-muted-foreground">
                  Created <RelativeTime value={request.createdAt} />, updated{" "}
                  <RelativeTime value={request.updatedAt} />
                </p>
              </li>
            ))
          : Array.from({ length: query.pageSize }, (_, row) => (
              <li key={row} className="flex h-[93px] flex-col justify-between px-4 py-4">
                <Skeleton className="h-3 w-full" />
                <Skeleton className="h-3 w-1/2" />
                <Skeleton className="h-3 w-3/4" />
              </li>
            ))}
      </ul>
    </>
  );
}
