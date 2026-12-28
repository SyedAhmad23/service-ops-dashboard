import { Badge } from "@/components/ui/badge";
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

/** The initials circle, in the list and on the map. Stale is hollow, so colour is not the only sign. */
export const PROVIDER_COLOURS: Record<ProviderDisplayStatus, string> = {
  available: "border-2 border-primary bg-card text-foreground",
  on_job: "bg-primary text-white",
  stale: "border-2 border-dashed border-pending bg-card text-pending-foreground",
};

const BADGE_COLOURS: Record<ProviderDisplayStatus, string> = {
  available: "bg-completed-soft text-completed-foreground",
  on_job: "bg-accent text-accent-foreground in-aria-[current=true]:bg-card",
  stale: "bg-pending-soft text-pending-foreground",
};

export function ProviderStatusBadge({ status }: { status: ProviderDisplayStatus }) {
  return (
    <Badge className={BADGE_COLOURS[status]}>
      <span aria-hidden className="size-1.5 rounded-full bg-current" />
      {PROVIDER_STATUS_NAMES[status]}
    </Badge>
  );
}
