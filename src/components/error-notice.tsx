import { CircleAlertIcon, RotateCwIcon } from "lucide-react";
import type { RefObject } from "react";
import { Button } from "@/components/ui/button";

type ErrorNoticeProps = {
  message: string;
  onRetry: () => void;
  isRetrying: boolean;
  // This notice disappears during the retry, so focus needs somewhere else to go.
  focusAfterwards: RefObject<HTMLElement | null>;
};

export function ErrorNotice({ message, onRetry, isRetrying, focusAfterwards }: ErrorNoticeProps) {
  function retry() {
    onRetry();
    focusAfterwards.current?.focus();
  }

  return (
    <div
      role="alert"
      className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-destructive/30 bg-destructive-soft px-4 py-3"
    >
      <p className="flex items-center gap-2 font-medium text-destructive">
        <CircleAlertIcon className="size-4 shrink-0" />
        {message}
      </p>
      <Button variant="outline" onClick={retry} disabled={isRetrying}>
        <RotateCwIcon />
        {isRetrying ? "Retrying…" : "Retry"}
      </Button>
    </div>
  );
}
