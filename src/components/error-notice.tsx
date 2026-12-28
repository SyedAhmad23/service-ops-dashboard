import { Button } from "@/components/ui/button";

type ErrorNoticeProps = { message: string; onRetry: () => void; isRetrying: boolean };

export function ErrorNotice({ message, onRetry, isRetrying }: ErrorNoticeProps) {
  return (
    <div
      role="alert"
      className="flex flex-wrap items-center justify-between gap-3 rounded border border-danger/30 bg-danger-soft px-4 py-3"
    >
      <p className="text-danger">{message}</p>
      <Button variant="outline" onClick={onRetry} disabled={isRetrying}>
        {isRetrying ? "Retrying…" : "Retry"}
      </Button>
    </div>
  );
}
