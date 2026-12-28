import { Highlight } from "@/components/highlight";
import { cn } from "@/lib/cn";
import type { RequestStatus } from "@/shared/service-request";

export const STATUS_NAMES: Record<RequestStatus, string> = {
  pending: "Pending",
  accepted: "Accepted",
  completed: "Completed",
  cancelled: "Cancelled",
};

const DOT_COLOURS: Record<RequestStatus, string> = {
  pending: "bg-status-pending",
  accepted: "bg-status-accepted",
  completed: "bg-status-completed",
  cancelled: "bg-status-cancelled",
};

export function StatusLabel({ status }: { status: RequestStatus }) {
  return (
    <span className="inline-flex items-center gap-2 whitespace-nowrap">
      <span aria-hidden className={cn("size-2 rounded-full", DOT_COLOURS[status])} />
      <Highlight value={status}>{STATUS_NAMES[status]}</Highlight>
    </span>
  );
}
