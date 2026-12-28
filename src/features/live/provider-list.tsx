import { RelativeTime } from "@/components/relative-time";
import { Skeleton } from "@/components/ui/skeleton";
import { useNow } from "@/lib/use-now";
import type { Provider } from "@/shared/provider";
import { displayStatus, ProviderStatusLabel } from "./provider-status";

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
    <ul
      aria-label="Providers"
      aria-busy={!providers}
      className="divide-y divide-line rounded border border-line bg-surface"
    >
      {providers
        ? providers.map((provider) => (
            <li key={provider.id}>
              <button
                type="button"
                aria-current={provider.id === selectedId ? "true" : undefined}
                onClick={() => onSelect(provider)}
                className="w-full cursor-pointer space-y-1 border-l-2 border-transparent px-4 py-2.5 text-left hover:bg-surface-hover focus-visible:-outline-offset-2 aria-[current=true]:border-accent aria-[current=true]:bg-accent-soft"
              >
                <span className="flex items-center justify-between gap-3">
                  <span className="font-medium">{provider.name}</span>
                  <ProviderStatusLabel status={displayStatus(provider, now)} />
                </span>
                <span className="flex items-center justify-between gap-3 text-ink-muted tabular-nums">
                  <span>
                    {provider.location.lat.toFixed(5)}, {provider.location.lng.toFixed(5)}
                  </span>
                  <RelativeTime value={provider.lastLocationAt} />
                </span>
              </button>
            </li>
          ))
        : Array.from({ length: SKELETON_ROWS }, (_, row) => (
            <li key={row} className="flex h-[65px] flex-col justify-between px-4 py-4">
              <Skeleton className="h-3 w-full" />
              <Skeleton className="h-3 w-2/3" />
            </li>
          ))}
    </ul>
  );
}
