"use client";

import {
  divIcon,
  latLngBounds,
  type DivIcon,
  type LatLngTuple,
  type Map as LeafletMap,
} from "leaflet";
import { useState, type Ref } from "react";
import { Marker, Tooltip, useMap, useMapEvents } from "react-leaflet";
import { BaseMap } from "@/components/base-map";
import { cn } from "@/lib/cn";
import { initials } from "@/lib/initials";
import { useNow } from "@/lib/use-now";
import type { Provider } from "@/shared/provider";
import { groupNearby } from "./group-nearby";
import {
  displayStatus,
  PROVIDER_COLOURS,
  PROVIDER_STATUS_NAMES,
  type ProviderDisplayStatus,
} from "./provider-status";

const MARKER_SIZE = 34;
// The map picks its first zoom before the tiles set a limit. Without this it could be infinite.
const MAX_ZOOM = 18;

type ProviderMarkersProps = {
  providers: Provider[];
  selectedId: string | null;
  onSelect: (provider: Provider) => void;
};

type ProviderMapProps = ProviderMarkersProps & {
  mapRef: Ref<LeafletMap>;
  // How much of the map's right side is behind the provider panel, in pixels.
  coveredRight: number;
};

export function ProviderMap({
  mapRef,
  providers,
  coveredRight,
  ...markers
}: ProviderMapProps) {
  return (
    <BaseMap
      mapRef={mapRef}
      maxZoom={MAX_ZOOM}
      bounds={providers.map(position)}
      boundsOptions={{ paddingTopLeft: [40, 56], paddingBottomRight: [40 + coveredRight, 40] }}
      tileErrorMessage="The map background didn't load. Provider positions are still up to date."
    >
      <ProviderMarkers providers={providers} {...markers} />
    </BaseMap>
  );
}

function ProviderMarkers({ providers, selectedId, onSelect }: ProviderMarkersProps) {
  const now = useNow();
  const map = useMap();
  const [zoom, setZoom] = useState(map.getZoom());
  useMapEvents({ zoomend: () => setZoom(map.getZoom()) });

  // The selected provider always has its own marker, so a selection never disappears in a group.
  const groups = groupNearby(
    providers.filter((provider) => provider.id !== selectedId),
    (provider) => map.project(position(provider), zoom),
    MARKER_SIZE,
  );
  const selected = providers.find((provider) => provider.id === selectedId);

  function zoomTo(group: Provider[]) {
    const animate = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    map.fitBounds(latLngBounds(group.map(position)), { padding: [80, 80], animate });
  }

  // Leaflet reads a marker's title only once, so the title is in the key to get a new marker.
  return [...groups, ...(selected ? [[selected]] : [])].map((group) => {
    const [provider, ...others] = group;
    if (!provider) return null;
    if (others.length > 0) {
      const names = group.map(({ name }) => name).join(", ");
      const title = `${group.length} providers: ${names}. Click to zoom in.`;
      return (
        <Marker
          key={title}
          position={latLngBounds(group.map(position)).getCenter()}
          icon={groupIcon(group.length)}
          title={title}
          keyboard={false}
          eventHandlers={{ click: () => zoomTo(group) }}
        />
      );
    }

    const isSelected = provider.id === selectedId;
    const status = displayStatus(provider, now);
    const title = `${provider.name}, ${PROVIDER_STATUS_NAMES[status]}`;
    return (
      <Marker
        key={`${provider.id} ${title}`}
        position={position(provider)}
        icon={markerIcon(provider.name, status, isSelected)}
        title={title}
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
  });
}

function position({ location }: Provider): LatLngTuple {
  return [location.lat, location.lng];
}

const markerIcons = new Map<string, DivIcon>();

function markerIcon(name: string, status: ProviderDisplayStatus, isSelected: boolean): DivIcon {
  return labelIcon(
    initials(name),
    cn(
      "rounded-full text-xs",
      status !== "stale" && "border-2 border-card",
      PROVIDER_COLOURS[status],
      isSelected && "ring-3 ring-foreground",
    ),
  );
}

// Square, so a group is not mistaken for one provider.
function groupIcon(count: number): DivIcon {
  return labelIcon(String(count), "rounded-md border-2 border-foreground bg-card text-sm");
}

/** Reuses icons, because Leaflet redraws a marker whenever it gets a new icon object. */
function labelIcon(text: string, className: string): DivIcon {
  const key = `${text}|${className}`;
  const existing = markerIcons.get(key);
  if (existing) return existing;

  const label = document.createElement("span");
  label.textContent = text;
  label.className = cn(
    "absolute inset-0 flex items-center justify-center font-semibold shadow-md",
    className,
  );
  const icon = divIcon({ className: "", iconSize: [MARKER_SIZE, MARKER_SIZE], html: label });
  markerIcons.set(key, icon);
  return icon;
}
