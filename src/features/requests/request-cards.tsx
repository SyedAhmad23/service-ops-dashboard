import Link from "next/link";
import { RelativeTime } from "@/components/relative-time";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  requestSortFieldSchema,
  type RequestListQuery,
  type RequestSortField,
  type ServiceRequest,
} from "@/shared/service-request";
import { changeListQuery } from "./list-query";
import { StatusLabel } from "./status-label";

const SORT_NAMES: Record<RequestSortField, string> = {
  id: "Request ID",
  customer: "Customer",
  provider: "Provider",
  status: "Status",
  createdAt: "Created",
  updatedAt: "Last updated",
};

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
      <div className="flex items-center gap-2 border-b border-line px-4 py-2">
        <label
          htmlFor="request-sort"
          className="sr-only text-ink-muted min-[360px]:not-sr-only"
        >
          Sort by
        </label>
        <select
          id="request-sort"
          value={query.sort}
          onChange={(event) =>
            changeListQuery({ sort: requestSortFieldSchema.parse(event.target.value) })
          }
          className="h-9 min-w-0 flex-1 rounded border border-line-strong bg-surface px-2 text-base"
        >
          {requestSortFieldSchema.options.map((field) => (
            <option key={field} value={field}>
              {SORT_NAMES[field]}
            </option>
          ))}
        </select>
        <Button
          variant="outline"
          className="h-9"
          onClick={() => changeListQuery({ order: query.order === "asc" ? "desc" : "asc" })}
        >
          {query.order === "asc" ? "Ascending" : "Descending"}
        </Button>
      </div>
      <ul className="divide-y divide-line">
        {requests
          ? requests.map((request) => (
              <li key={request.id} className="relative space-y-1 px-4 py-3 active:bg-surface-hover">
                <div className="flex items-center justify-between">
                  <Link
                    href={`/requests/${request.id}`}
                    className="font-medium text-accent tabular-nums after:absolute after:inset-0"
                  >
                    {request.id}
                  </Link>
                  <StatusLabel status={request.status} />
                </div>
                <p>{request.customer}</p>
                <p className="text-ink-muted">Provider: {request.providerName ?? "Not assigned"}</p>
                <p className="text-ink-muted">
                  Created <RelativeTime value={request.createdAt} />, updated{" "}
                  <RelativeTime value={request.updatedAt} />
                </p>
              </li>
            ))
          : Array.from({ length: query.pageSize }, (_, row) => (
              <li key={row} className="flex h-[117px] flex-col justify-between px-4 py-4">
                <Skeleton className="h-3 w-full" />
                <Skeleton className="h-3 w-1/2" />
                <Skeleton className="h-3 w-2/3" />
                <Skeleton className="h-3 w-3/4" />
              </li>
            ))}
      </ul>
    </>
  );
}
