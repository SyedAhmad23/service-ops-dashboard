import { Highlight } from "@/components/highlight";
import { Skeleton } from "@/components/ui/skeleton";
import { REQUEST_STATUSES, type RequestStatus } from "@/shared/service-request";
import { toggleStatusFilter } from "./list-query";
import { StatusLabel } from "./status-label";

type StatusCountsProps = {
  counts?: Record<RequestStatus, number>;
  isLoading: boolean;
  selected?: RequestStatus;
};

export function StatusCounts({ counts, isLoading, selected }: StatusCountsProps) {
  return (
    <div
      role="group"
      aria-label="Filter by status"
      className="grid grid-cols-2 gap-px overflow-hidden rounded border border-line bg-line sm:grid-cols-4"
    >
      {REQUEST_STATUSES.map((status) => (
        <button
          key={status}
          type="button"
          aria-pressed={status === selected}
          onClick={() => toggleStatusFilter(status, selected)}
          className="flex flex-col items-start gap-1 bg-surface px-4 py-3 text-left hover:bg-surface-hover focus-visible:-outline-offset-2 aria-pressed:bg-accent-soft aria-pressed:shadow-[inset_0_-2px_0_var(--color-accent)]"
        >
          <StatusLabel status={status} />
          <span className="flex h-7 items-center text-xl font-semibold tabular-nums">
            {isLoading && <Skeleton className="h-5 w-8" />}
            {!isLoading && !counts && "–"}
            {counts && <Highlight value={counts[status]}>{counts[status]}</Highlight>}
          </span>
        </button>
      ))}
    </div>
  );
}
