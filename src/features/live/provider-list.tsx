import { RelativeTime } from "@/components/relative-time";
import { Avatar } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { useNow } from "@/lib/use-now";
import type { Provider } from "@/shared/provider";
import { displayStatus, PROVIDER_COLOURS, ProviderStatusBadge } from "./provider-status";

const SKELETON_ROWS = 6;

type ProviderListProps = {
  providers: Provider[] | undefined;
  selectedId: string | null;
  onSelect: (provider: Provider) => void;
};

/** Holds everything the map shows, so the map is never the only way to get it. */
export function ProviderList({ providers, selectedId, onSelect }: ProviderListProps) {
  const now = useNow();

  return (
    <ul aria-label="Providers" aria-busy={!providers} className="divide-y divide-border">
      {providers
        ? providers.map((provider) => {
            const status = displayStatus(provider, now);
            return (
              <li key={provider.id}>
                <button
                  type="button"
                  aria-current={provider.id === selectedId ? "true" : undefined}
                  onClick={() => onSelect(provider)}
                  className="flex w-full items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-muted focus-visible:-outline-offset-2 aria-[current=true]:bg-accent aria-[current=true]:shadow-[inset_3px_0_0_var(--color-primary)]"
                >
                  <Avatar name={provider.name} className={`size-9 ${PROVIDER_COLOURS[status]}`} />
                  <span className="min-w-0 flex-1 space-y-0.5">
                    <span className="flex items-center justify-between gap-2">
                      <span className="truncate font-medium">{provider.name}</span>
                      <ProviderStatusBadge status={status} />
                    </span>
                    <span className="flex items-center justify-between gap-2 text-xs text-muted-foreground tabular-nums">
                      <span>
                        {provider.location.lat.toFixed(5)}, {provider.location.lng.toFixed(5)}
                      </span>
                      <RelativeTime value={provider.lastLocationAt} />
                    </span>
                  </span>
                </button>
              </li>
            );
          })
        : Array.from({ length: SKELETON_ROWS }, (_, row) => (
            <li key={row} className="flex h-[67px] items-center gap-3 px-4">
              <Skeleton className="size-9 rounded-full" />
              <span className="flex flex-1 flex-col gap-3">
                <Skeleton className="h-3 w-full" />
                <Skeleton className="h-3 w-2/3" />
              </span>
            </li>
          ))}
    </ul>
  );
}
