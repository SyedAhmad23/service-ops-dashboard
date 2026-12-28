"use client";

import "leaflet/dist/leaflet.css";
import { divIcon, type LatLngTuple, type Map as LeafletMap } from "leaflet";
import { useState, type Ref } from "react";
import { AttributionControl, MapContainer, Marker, TileLayer, Tooltip } from "react-leaflet";
import { cn } from "@/lib/cn";
import { useNow } from "@/lib/use-now";
import type { Provider } from "@/shared/provider";
import {
  displayStatus,
  PROVIDER_DOT_COLOURS,
  PROVIDER_STATUS_NAMES,
  type ProviderDisplayStatus,
} from "./provider-status";

type ProviderMapProps = {
  mapRef: Ref<LeafletMap>;
  providers: Provider[];
  selectedId: string | null;
  onSelect: (provider: Provider) => void;
};

export function ProviderMap({ mapRef, providers, selectedId, onSelect }: ProviderMapProps) {
  const now = useNow();
  const [hasTileError, setHasTileError] = useState(false);

  return (
    // "isolate" keeps Leaflet's high z-index values below the top bar and dialogs.
    <div className="relative isolate h-full">
      <MapContainer
        ref={mapRef}
        bounds={providers.map(position)}
        // The larger top padding keeps markers clear of the message below.
        boundsOptions={{ paddingTopLeft: [40, 84], paddingBottomRight: [40, 40] }}
        attributionControl={false}
        className="h-full rounded"
        style={{ fontFamily: "inherit", background: "var(--color-line)" }}
      >
        <AttributionControl prefix={false} />
        <TileLayer
          url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          maxZoom={19}
          eventHandlers={{
            tileerror: () => setHasTileError(true),
            tileload: () => setHasTileError(false),
          }}
        />
        {providers.map((provider) => {
          const isSelected = provider.id === selectedId;
          const status = displayStatus(provider, now);
          return (
            <Marker
              key={provider.id}
              position={position(provider)}
              icon={MARKER_ICONS[isSelected ? "selected" : "normal"][status]}
              title={`${provider.name}, ${PROVIDER_STATUS_NAMES[status]}`}
              // The provider list does the same for keyboards, so markers are not extra tab stops.
              keyboard={false}
              zIndexOffset={isSelected ? 1000 : 0}
              eventHandlers={{ click: () => onSelect(provider) }}
            >
              {isSelected && (
                <Tooltip permanent direction="top" offset={[0, -12]}>
                  {provider.name}
                </Tooltip>
              )}
            </Marker>
          );
        })}
      </MapContainer>
      {hasTileError && (
        <p
          role="status"
          className="absolute top-3 right-3 left-14 z-[1000] w-fit rounded border border-line bg-surface px-3 py-2"
        >
          The map background didn&apos;t load. Provider positions are still up to date.
        </p>
      )}
    </div>
  );
}

function position({ location }: Provider): LatLngTuple {
  return [location.lat, location.lng];
}

// Created once, because Leaflet redraws a marker whenever it gets a new icon object.
const MARKER_ICONS = { normal: createIcons(false), selected: createIcons(true) };

function createIcons(isSelected: boolean) {
  const create = (status: ProviderDisplayStatus) =>
    divIcon({
      className: "rounded-full",
      iconSize: [28, 28],
      html: `<span class="${cn(
        "absolute inset-0 m-auto rounded-full border-2 border-surface shadow-sm",
        PROVIDER_DOT_COLOURS[status],
        isSelected ? "size-5 ring-3 ring-accent" : "size-4 ring-1 ring-ink/40",
      )}"></span>`,
    });
  return { available: create("available"), on_job: create("on_job"), stale: create("stale") };
}
