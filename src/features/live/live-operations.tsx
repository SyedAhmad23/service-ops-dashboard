"use client";

import type { Map as LeafletMap } from "leaflet";
import dynamic from "next/dynamic";
import { useRef, useState } from "react";
import { ErrorNotice } from "@/components/error-notice";
import { Skeleton } from "@/components/ui/skeleton";
import type { Provider } from "@/shared/provider";
import { ProviderList } from "./provider-list";
import { useProviders } from "./queries";

const MapSkeleton = () => <Skeleton className="block h-full" />;

// Leaflet reads `window` as soon as it is imported, so the server must never load it.
const ProviderMap = dynamic(() => import("./provider-map").then((module) => module.ProviderMap), {
  ssr: false,
  loading: MapSkeleton,
});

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
    <div className="space-y-4">
      <h1 ref={headingRef} tabIndex={-1} className="text-lg font-semibold">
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
        <p className="rounded border border-line bg-surface px-4 py-12 text-center">
          There are no providers yet.
        </p>
      )}

      {(providers ? providers.length > 0 : !isError) && (
        <div className="grid items-start gap-4 lg:grid-cols-[1fr_22rem]">
          <section
            aria-label="Provider map"
            className="h-[45vh] min-h-72 rounded border border-line bg-surface lg:h-[calc(100vh-9.5rem)]"
          >
            {providers ? (
              <ProviderMap
                mapRef={mapRef}
                providers={providers}
                selectedId={selectedId}
                onSelect={(provider) => setSelectedId(provider.id)}
              />
            ) : (
              <MapSkeleton />
            )}
          </section>
          <ProviderList providers={providers} selectedId={selectedId} onSelect={selectFromList} />
        </div>
      )}
    </div>
  );
}
