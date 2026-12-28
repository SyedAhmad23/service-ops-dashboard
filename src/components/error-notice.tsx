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
      className="flex flex-wrap items-center justify-between gap-3 rounded border border-danger/30 bg-danger-soft px-4 py-3"
    >
      <p className="text-danger">{message}</p>
      <Button variant="outline" onClick={retry} disabled={isRetrying}>
        {isRetrying ? "Retrying…" : "Retry"}
      </Button>
    </div>
  );
}
