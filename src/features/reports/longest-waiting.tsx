import { ArrowRightIcon } from "lucide-react";
import Link from "next/link";
import { formatDuration } from "@/lib/duration";
import { useNow } from "@/lib/use-now";
import type { ReportResponse } from "@/shared/report";

type LongestWaitingProps = {
  requests: ReportResponse["longestWaiting"];
  pendingCount: number;
};

export function LongestWaiting({ requests, pendingCount }: LongestWaitingProps) {
  const now = useNow();
  if (requests.length === 0) {
    return <p className="border-t border-border px-5 py-16 text-center">No requests are pending.</p>;
  }

  return (
    <>
      <ol aria-label="Longest waiting requests" className="flex-1">
        {requests.map(({ id, customer, createdAt }) => (
          <li
            key={id}
            className="group relative flex h-14 items-center justify-between gap-3 border-t border-border px-5 transition-colors hover:bg-accent/60"
          >
            <div className="min-w-0">
              <Link
                href={`/requests/${id}`}
                className="font-semibold group-hover:underline after:absolute after:inset-0"
              >
                {id}
              </Link>
              <p className="truncate text-muted-foreground">{customer}</p>
            </div>
            <p className="shrink-0 font-medium text-pending-foreground tabular-nums">
              {now && formatDuration((now - Date.parse(createdAt)) / 60_000)}
            </p>
          </li>
        ))}
      </ol>
      <Link
        href="/?status=pending&sort=createdAt&order=asc"
        className="flex h-12 items-center justify-between border-t border-border px-5 font-medium transition-colors hover:bg-accent/60 focus-visible:-outline-offset-2"
      >
        View all {pendingCount} pending
        <ArrowRightIcon className="size-4" />
      </Link>
    </>
  );
}
