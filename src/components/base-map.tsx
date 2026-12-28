"use client";

import "leaflet/dist/leaflet.css";
import type { Map as LeafletMap } from "leaflet";
import { useEffect, useState, type Ref } from "react";
import {
  AttributionControl,
  MapContainer,
  TileLayer,
  useMap,
  type MapContainerProps,
} from "react-leaflet";

type BaseMapProps = MapContainerProps & { mapRef?: Ref<LeafletMap>; tileErrorMessage: string };

/** The map background that both maps share. Import it in the browser only: Leaflet needs `window`. */
export function BaseMap({ mapRef, tileErrorMessage, children, ...options }: BaseMapProps) {
  const [hasTileError, setHasTileError] = useState(false);

  return (
    // "isolate" keeps Leaflet's high z-index values below the navigation and dialogs.
    <div className="relative isolate h-full">
      <MapContainer
        ref={mapRef}
        attributionControl={false}
        className="h-full rounded-[7px]"
        {...options}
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
        <ResizeWatcher />
        {children}
      </MapContainer>
      {hasTileError && (
        <p
          role="status"
          className="absolute bottom-8 left-3 z-[1000] mr-3 w-fit rounded-md border border-border bg-card px-3 py-2 shadow-xs"
        >
          {tileErrorMessage}
        </p>
      )}
    </div>
  );
}

/** Leaflet only notices window resizes, but pinning the sidebar also changes the map size. */
function ResizeWatcher() {
  const map = useMap();
  useEffect(() => {
    const observer = new ResizeObserver(() => map.invalidateSize({ debounceMoveend: true }));
    observer.observe(map.getContainer());
    return () => observer.disconnect();
  }, [map]);
  return null;
}
