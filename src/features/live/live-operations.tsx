"use client";

import type { Map as LeafletMap } from "leaflet";
import dynamic from "next/dynamic";
import { useRef, useState } from "react";
import { ErrorNotice } from "@/components/error-notice";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useNow } from "@/lib/use-now";
import type { Provider } from "@/shared/provider";
import { ProviderList } from "./provider-list";
import { displayStatus } from "./provider-status";
import { useProviders } from "./queries";

const MapSkeleton = () => <Skeleton className="block h-full" />;

// Leaflet reads `window` as soon as it is imported, so the server must never load it.
const ProviderMap = dynamic(() => import("./provider-map").then((module) => module.ProviderMap), {
  ssr: false,
  loading: MapSkeleton,
});

const PANEL_WIDTH = 352;

export function LiveOperations() {
  const { data, isError, isFetching, refetch } = useProviders();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const mapRef = useRef<LeafletMap>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const providers = data?.items;

  function selectFromList(provider: Provider) {
    setSelectedId(provider.id);
    const animate = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    mapRef.current?.panTo([provider.location.lat, provider.location.lng], { animate });
  }

  return (
    <div className="space-y-5">
      <h1 ref={headingRef} tabIndex={-1} className="text-2xl font-semibold tracking-tight">
        Live operations
      </h1>

      {isError && (
        <ErrorNotice
          message="Couldn't load providers. Try again."
          onRetry={() => refetch()}
          isRetrying={isFetching}
          focusAfterwards={headingRef}
        />
      )}

      {providers?.length === 0 && (
        <Card className="px-4 py-16 text-center">There are no providers yet.</Card>
      )}

      {(providers ? providers.length > 0 : !isError) && (
        // On wide screens the list lies on top of the map. Below that, it comes after the map.
        <div className="relative space-y-4 lg:space-y-0">
          <Card
            role="region"
            aria-label="Provider map"
            className="h-[45vh] min-h-72 lg:h-[calc(100dvh-6.25rem)] lg:min-h-[32rem]"
          >
            {providers ? (
              <ProviderMap
                mapRef={mapRef}
                providers={providers}
                selectedId={selectedId}
                onSelect={(provider) => setSelectedId(provider.id)}
                coveredRight={window.innerWidth >= 1024 ? PANEL_WIDTH : 0}
              />
            ) : (
              <MapSkeleton />
            )}
          </Card>
          <Card className="lg:absolute lg:top-4 lg:right-4 lg:max-h-[calc(100%-4rem)] lg:w-[21rem] lg:overflow-y-auto lg:shadow-lg">
            <ProviderSummary providers={providers} />
            <ProviderList providers={providers} selectedId={selectedId} onSelect={selectFromList} />
          </Card>
        </div>
      )}
    </div>
  );
}

function ProviderSummary({ providers }: { providers: Provider[] | undefined }) {
  const now = useNow();
  const staleCount = providers?.filter(
    (provider) => displayStatus(provider, now) === "stale",
  ).length;

  return (
    <div className="flex h-12 items-center justify-between border-b border-border px-4">
      <h2 className="font-semibold">Providers</h2>
      {providers && staleCount !== undefined && (
        <p className="text-muted-foreground tabular-nums">
          {providers.length - staleCount} of {providers.length} reporting
        </p>
      )}
    </div>
  );
}
