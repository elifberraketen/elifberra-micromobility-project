import { useEffect, useRef } from "react";
import mapboxgl from "mapbox-gl";
import type { Station, Vehicle, VehicleType } from "@/types";

mapboxgl.accessToken = import.meta.env.VITE_MAPBOX_MAP_API_KEY ?? "";

// Konya city center.
const KONYA_CENTER: [number, number] = [32.4933, 37.8746];

const VEHICLE_COLORS: Record<VehicleType, string> = {
  Bike: "#2E7D6B",
  EBike: "#1B4B66",
  Scooter: "#C1653B",
};

interface MapViewProps {
  stations: Station[];
  vehicles: Map<number, Vehicle>;
  onSelectStation: (station: Station) => void;
  onSelectVehicle: (vehicleId: number) => void;
}


 //Fullscreen Mapbox map. Stations render as static circle markers (from
 
export function MapView({ stations, vehicles, onSelectStation, onSelectVehicle }: MapViewProps) {
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<mapboxgl.Map | null>(null);
  const stationMarkersRef = useRef<Map<number, mapboxgl.Marker>>(new Map());
  const vehicleMarkersRef = useRef<Map<number, mapboxgl.Marker>>(new Map());

  // Initialize map once.
  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return;

    mapRef.current = new mapboxgl.Map({
      container: mapContainerRef.current,
      style: "mapbox://styles/mapbox/light-v11",
      center: KONYA_CENTER,
      zoom: 13,
    });

    mapRef.current.addControl(new mapboxgl.NavigationControl(), "top-right");

    return () => {
      mapRef.current?.remove();
      mapRef.current = null;
    };
  }, []);

  // Sync station markers.
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    for (const station of stations) {
      if (stationMarkersRef.current.has(station.id)) continue;

      const el = document.createElement("div");
      el.className = "station-marker";
      el.style.cssText = `
        width: 16px; height: 16px; border-radius: 9999px;
        background: #1B4B66; border: 2px solid white;
        box-shadow: 0 1px 4px rgba(0,0,0,0.4); cursor: pointer;
      `;
      el.addEventListener("click", () => onSelectStation(station));

      const marker = new mapboxgl.Marker({ element: el })
        .setLngLat([station.longitude, station.latitude])
        .addTo(map);

      stationMarkersRef.current.set(station.id, marker);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stations]);

  // Sync vehicle markers on every position update.
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    const seen = new Set<number>();

    for (const vehicle of vehicles.values()) {
      seen.add(vehicle.id);
      const existing = vehicleMarkersRef.current.get(vehicle.id);

      if (existing) {
        existing.setLngLat([vehicle.currentLongitude, vehicle.currentLatitude]);
        continue;
      }

      const el = document.createElement("div");
      el.className = "vehicle-marker";
      el.style.cssText = `
        width: 12px; height: 12px; border-radius: 9999px;
        background: ${VEHICLE_COLORS[vehicle.type]};
        border: 2px solid white; box-shadow: 0 1px 3px rgba(0,0,0,0.5);
        cursor: pointer;
      `;
      el.addEventListener("click", () => onSelectVehicle(vehicle.id));

      const marker = new mapboxgl.Marker({ element: el })
        .setLngLat([vehicle.currentLongitude, vehicle.currentLatitude])
        .addTo(map);

      vehicleMarkersRef.current.set(vehicle.id, marker);
    }

    // Remove markers for vehicles no longer present (e.g. filtered out).
    for (const [id, marker] of vehicleMarkersRef.current) {
      if (!seen.has(id)) {
        marker.remove();
        vehicleMarkersRef.current.delete(id);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [vehicles]);

  return <div ref={mapContainerRef} className="absolute inset-0" />;
}
