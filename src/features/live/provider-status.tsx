import { cn } from "@/lib/cn";
import type { Provider, ProviderStatus } from "@/shared/provider";

const STALE_AFTER_MS = 30_000;

export type ProviderDisplayStatus = ProviderStatus | "stale";

/** A provider whose location is old is shown as stale, whatever its last known status was. */
export function displayStatus(provider: Provider, now: number | null): ProviderDisplayStatus {
  const isStale = now !== null && now - Date.parse(provider.lastLocationAt) > STALE_AFTER_MS;
  return isStale ? "stale" : provider.status;
}

export const PROVIDER_STATUS_NAMES: Record<ProviderDisplayStatus, string> = {
  available: "Available",
  on_job: "On job",
  stale: "Stale",
};

export const PROVIDER_DOT_COLOURS: Record<ProviderDisplayStatus, string> = {
  available: "bg-status-completed",
  on_job: "bg-status-accepted",
  stale: "bg-status-cancelled",
};

export function ProviderStatusLabel({ status }: { status: ProviderDisplayStatus }) {
  return (
    <span className="inline-flex items-center gap-2 whitespace-nowrap">
      <span aria-hidden className={cn("size-2 rounded-full", PROVIDER_DOT_COLOURS[status])} />
      {PROVIDER_STATUS_NAMES[status]}
    </span>
  );
}
