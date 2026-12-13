import { useCallback, useMemo, useState } from "react";
import { MapView } from "@/components/MapView";
import { ControlPanel } from "@/components/ControlPanel";
import { StationDetailPanel } from "@/components/StationDetailPanel";
import { VehicleDetailPanel } from "@/components/VehicleDetailPanel";
import { SearchBar } from "@/components/SearchBar";
import { FilterButtons } from "@/components/FilterButtons";
import { useStations } from "@/hooks/useStations";
import { useSignalR } from "@/hooks/useSignalR";
import { apiGet } from "@/lib/utils";
import type { Station, Vehicle, VehicleState, VehiclePositionUpdate } from "@/types";

export default function App() {
  const { stations } = useStations();
  const [vehicles, setVehicles] = useState<Map<number, Vehicle>>(new Map());
  const [selectedStation, setSelectedStation] = useState<Station | null>(null);
  const [selectedVehicleId, setSelectedVehicleId] = useState<number | null>(null);
  const [stateFilter, setStateFilter] = useState<VehicleState | "All">("All");

  const handlePositions = useCallback((updates: VehiclePositionUpdate[]) => {
    setVehicles((prev) => {
      const next = new Map(prev);
      for (const u of updates) {
        const existing = next.get(u.vehicleId);
        if (existing) {
          next.set(u.vehicleId, {
            ...existing,
            currentLatitude: u.lat,
            currentLongitude: u.lng,
            state: u.state,
            dailyDistanceKm: u.dailyDistanceKm,
          });
        }
      }
      return next;
    });
  }, []);

  const { isConnected, isRunning, start, stop, setParams } = useSignalR(handlePositions);

  // Initial vehicle snapshot, refreshed whenever the filter changes.
  useMemo(() => {
    const query = stateFilter === "All" ? "" : `?state=${stateFilter}`;
    apiGet<Vehicle[]>(`/api/vehicles${query}`)
      .then((list) => setVehicles(new Map(list.map((v) => [v.id, v]))))
      .catch(console.error);
  }, [stateFilter]);

  const visibleVehicles = useMemo(() => {
    if (stateFilter === "All") return vehicles;
    const filtered = new Map<number, Vehicle>();
    for (const [id, v] of vehicles) if (v.state === stateFilter) filtered.set(id, v);
    return filtered;
  }, [vehicles, stateFilter]);

  return (
    <div className="relative h-screen w-screen overflow-hidden font-body">
      <MapView
        stations={stations}
        vehicles={visibleVehicles}
        onSelectStation={(s) => {
          setSelectedStation(s);
          setSelectedVehicleId(null);
        }}
        onSelectVehicle={(id) => {
          setSelectedVehicleId(id);
          setSelectedStation(null);
        }}
      />

      {/* Top-left: brand + search */}
      <div className="pointer-events-none absolute left-4 top-4 flex flex-col gap-3">
        <div className="pointer-events-auto w-fit rounded-full bg-konya-blue px-4 py-1.5 font-display text-sm font-semibold tracking-wide text-white shadow-lg">
          Konya Bisiklet
        </div>
        <div className="pointer-events-auto">
          <SearchBar stations={stations} onSelect={setSelectedStation} />
        </div>
      </div>

      {/* Top-right: simulation control panel */}
      <div className="absolute right-4 top-4">
        <ControlPanel
          isConnected={isConnected}
          isRunning={isRunning}
          onStart={start}
          onStop={stop}
          onParamsChange={setParams}
        />
      </div>

      {/* Bottom-left: vehicle state filters */}
      <div className="absolute bottom-4 left-4">
        <FilterButtons active={stateFilter} onChange={setStateFilter} />
      </div>

      {/* Bottom-right: selected station / vehicle detail */}
      <div className="absolute bottom-4 right-4">
        {selectedStation && (
          <StationDetailPanel station={selectedStation} onClose={() => setSelectedStation(null)} />
        )}
        {selectedVehicleId !== null && (
          <VehicleDetailPanel vehicleId={selectedVehicleId} onClose={() => setSelectedVehicleId(null)} />
        )}
      </div>
    </div>
  );
}
