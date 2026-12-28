import { Highlight } from "@/components/highlight";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/cn";
import type { RequestStatus } from "@/shared/service-request";

export const STATUS_NAMES: Record<RequestStatus, string> = {
  pending: "Pending",
  accepted: "Accepted",
  completed: "Completed",
  cancelled: "Cancelled",
};

export const STATUS_COLOURS: Record<RequestStatus, string> = {
  pending: "bg-pending",
  accepted: "bg-accepted",
  completed: "bg-completed",
  cancelled: "bg-cancelled",
};

const BADGE_COLOURS: Record<RequestStatus, string> = {
  pending: "bg-pending-soft text-pending-foreground",
  accepted: "bg-accepted-soft text-accepted-foreground",
  completed: "bg-completed-soft text-completed-foreground",
  cancelled: "bg-cancelled-soft text-cancelled-foreground",
};

export function StatusBadge({ status }: { status: RequestStatus }) {
  return (
    <Badge className={BADGE_COLOURS[status]}>
      <span aria-hidden className={cn("size-1.5 rounded-full", STATUS_COLOURS[status])} />
      <Highlight value={status}>{STATUS_NAMES[status]}</Highlight>
    </Badge>
  );
}
