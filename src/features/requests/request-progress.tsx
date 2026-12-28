import { CheckIcon, XIcon } from "lucide-react";
import { cn } from "@/lib/cn";
import type { RequestStatus } from "@/shared/service-request";

// Only a Pending request can be cancelled, so a cancelled one never had a provider.
const CANCELLED_STEPS = ["Requested", "Cancelled, no provider sent"];
const STEPS = ["Requested", "Provider assigned", "Service completed"];

const STEPS_DONE: Record<RequestStatus, number> = {
  pending: 1,
  accepted: 2,
  completed: 3,
  cancelled: 2,
};

export function RequestProgress({ status }: { status: RequestStatus }) {
  const isCancelled = status === "cancelled";
  const steps = isCancelled ? CANCELLED_STEPS : STEPS;
  const done = STEPS_DONE[status];

  return (
    <ol aria-label="Progress" className="px-5 py-4">
      {steps.map((step, index) => {
        const isDone = index < done;
        const isCancelStep = isCancelled && index === 1;
        const Icon = isCancelStep ? XIcon : CheckIcon;
        return (
          <li
            key={step}
            aria-current={index === done - 1 ? "step" : undefined}
            className="group relative flex items-center gap-3 pb-5 last:pb-0"
          >
            <span
              aria-hidden
              className={cn(
                "absolute top-6 bottom-0 left-3 w-px group-last:hidden",
                index < done - 1 ? "bg-primary" : "bg-border",
              )}
            />
            <span
              aria-hidden
              className={cn(
                "flex size-6 shrink-0 items-center justify-center rounded-full border",
                isDone ? "border-primary bg-primary text-white" : "border-input bg-card",
                isCancelStep && "border-cancelled-foreground bg-cancelled-foreground",
              )}
            >
              {isDone && <Icon className="size-3.5" />}
            </span>
            <span className={isDone ? "font-medium" : "text-muted-foreground"}>
              {step}
              {!isDone && <span className="sr-only"> (not yet)</span>}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
