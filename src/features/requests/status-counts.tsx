import { Highlight } from "@/components/highlight";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/cn";
import { REQUEST_STATUSES, type RequestStatus } from "@/shared/service-request";
import { toggleStatusFilter } from "./list-query";
import { STATUS_COLOURS, STATUS_NAMES } from "./status-label";

type StatusCountsProps = {
  counts?: Record<RequestStatus, number>;
  isLoading: boolean;
  selected?: RequestStatus;
};

/** The four counts are also the status filters. Each bar shows that status's share of all requests. */
export function StatusCounts({ counts, isLoading, selected }: StatusCountsProps) {
  const total = counts ? Object.values(counts).reduce((sum, count) => sum + count, 0) : 0;

  return (
    <Card>
      <div
        role="group"
        aria-label="Filter by status"
        className="grid grid-cols-2 gap-1.5 p-1.5 sm:grid-cols-4"
      >
        {REQUEST_STATUSES.map((status) => {
          const share = counts && total > 0 ? Math.round((counts[status] / total) * 100) : 0;
          return (
            <button
              key={status}
              type="button"
              aria-pressed={status === selected}
              onClick={() => toggleStatusFilter(status, selected)}
              className="group rounded-md px-3.5 py-3 text-left transition-colors hover:bg-accent aria-pressed:bg-primary aria-pressed:text-primary-foreground aria-pressed:[--live-change:var(--color-muted-foreground)]"
            >
              <span className="flex items-center gap-2 font-medium">
                <span aria-hidden className={cn("size-2 rounded-full", STATUS_COLOURS[status])} />
                {STATUS_NAMES[status]}
              </span>
              <span className="mt-1.5 flex h-8 items-baseline justify-between gap-2">
                <span className="text-3xl leading-8 font-semibold tracking-tight tabular-nums">
                  {isLoading && <Skeleton className="h-6 w-10" />}
                  {!isLoading && !counts && "–"}
                  {counts && <Highlight value={counts[status]}>{counts[status]}</Highlight>}
                </span>
                {counts && (
                  <span
                    aria-hidden
                    className="text-muted-foreground tabular-nums group-aria-pressed:text-sidebar-muted"
                  >
                    {share}%
                  </span>
                )}
              </span>
              <span
                aria-hidden
                className="mt-2.5 block h-1 overflow-hidden rounded-full bg-border group-aria-pressed:bg-white/20"
              >
                <span
                  style={{ width: `${share}%` }}
                  className={cn(
                    "block h-full rounded-full transition-[width] duration-500 motion-reduce:transition-none",
                    STATUS_COLOURS[status],
                  )}
                />
              </span>
            </button>
          );
        })}
      </div>
    </Card>
  );
}
