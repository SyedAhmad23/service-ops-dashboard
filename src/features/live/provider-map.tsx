"use client";

import { divIcon, type DivIcon, type LatLngTuple, type Map as LeafletMap } from "leaflet";
import type { Ref } from "react";
import { Marker, Tooltip } from "react-leaflet";
import { BaseMap } from "@/components/base-map";
import { cn } from "@/lib/cn";
import { initials } from "@/lib/initials";
import { useNow } from "@/lib/use-now";
import type { Provider } from "@/shared/provider";
import {
  displayStatus,
  PROVIDER_COLOURS,
  PROVIDER_STATUS_NAMES,
  type ProviderDisplayStatus,
} from "./provider-status";

type ProviderMapProps = {
  mapRef: Ref<LeafletMap>;
  providers: Provider[];
  selectedId: string | null;
  onSelect: (provider: Provider) => void;
  // How much of the map's right side is behind the provider panel, in pixels.
  coveredRight: number;
};

export function ProviderMap({
  mapRef,
  providers,
  selectedId,
  onSelect,
  coveredRight,
}: ProviderMapProps) {
  const now = useNow();

  return (
    <BaseMap
      mapRef={mapRef}
      bounds={providers.map(position)}
      boundsOptions={{ paddingTopLeft: [40, 56], paddingBottomRight: [40 + coveredRight, 40] }}
      tileErrorMessage="The map background didn't load. Provider positions are still up to date."
    >
      {providers.map((provider) => {
        const isSelected = provider.id === selectedId;
        const status = displayStatus(provider, now);
        return (
          <Marker
            key={provider.id}
            position={position(provider)}
            icon={markerIcon(provider.name, status, isSelected)}
            title={`${provider.name}, ${PROVIDER_STATUS_NAMES[status]}`}
            // The provider list does the same for keyboards, so markers are not extra tab stops.
            keyboard={false}
            zIndexOffset={isSelected ? 1000 : 0}
            eventHandlers={{ click: () => onSelect(provider) }}
          >
            {isSelected && (
              <Tooltip permanent direction="top" offset={[0, -20]}>
                {provider.name}
              </Tooltip>
            )}
          </Marker>
        );
      })}
    </BaseMap>
  );
}

function position({ location }: Provider): LatLngTuple {
  return [location.lat, location.lng];
}

const markerIcons = new Map<string, DivIcon>();

/** Reuses icons, because Leaflet redraws a marker whenever it gets a new icon object. */
function markerIcon(name: string, status: ProviderDisplayStatus, isSelected: boolean): DivIcon {
  const key = `${name}|${status}|${isSelected}`;
  const existing = markerIcons.get(key);
  if (existing) return existing;

  const label = document.createElement("span");
  label.textContent = initials(name);
  label.className = cn(
    "absolute inset-0 flex items-center justify-center rounded-full text-xs font-semibold shadow-md",
    status !== "stale" && "border-2 border-card",
    PROVIDER_COLOURS[status],
    isSelected && "ring-3 ring-foreground",
  );
  const icon = divIcon({ className: "", iconSize: [34, 34], html: label });
  markerIcons.set(key, icon);
  return icon;
}
