"use client";

import { divIcon, type LatLngTuple } from "leaflet";
import { Marker, Polyline, Tooltip } from "react-leaflet";
import { BaseMap } from "@/components/base-map";
import type { Coordinates } from "@/shared/coordinates";

type RouteMapProps = { pickup: Coordinates; destination: Coordinates };

/** The same coordinates are written as text beside the map, so nothing here is map-only. */
export function RouteMap({ pickup, destination }: RouteMapProps) {
  const start: LatLngTuple = [pickup.lat, pickup.lng];
  const end: LatLngTuple = [destination.lat, destination.lng];

  return (
    <BaseMap
      bounds={[start, end]}
      boundsOptions={{ padding: [64, 64] }}
      // Otherwise scrolling down the page would zoom the map.
      scrollWheelZoom={false}
      tileErrorMessage="The map background didn't load. The positions are still correct."
    >
      <Polyline
        positions={[start, end]}
        pathOptions={{ color: "#18181b", weight: 3, dashArray: "1 8", interactive: false }}
      />
      <Marker position={start} icon={PICKUP_ICON} title="Pickup" keyboard={false}>
        <Tooltip permanent direction="top" offset={[0, -10]}>
          Pickup
        </Tooltip>
      </Marker>
      <Marker position={end} icon={DESTINATION_ICON} title="Destination" keyboard={false}>
        <Tooltip permanent direction="top" offset={[0, -10]}>
          Destination
        </Tooltip>
      </Marker>
    </BaseMap>
  );
}

const PICKUP_ICON = divIcon({
  className: "rounded-full border-4 border-primary bg-card shadow-md",
  iconSize: [20, 20],
});

const DESTINATION_ICON = divIcon({
  className: "rounded-full border-4 border-card bg-primary shadow-md ring-1 ring-primary",
  iconSize: [20, 20],
});
