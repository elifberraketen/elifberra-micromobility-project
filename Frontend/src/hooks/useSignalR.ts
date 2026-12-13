import { useEffect, useRef, useState, useCallback } from "react";
import * as signalR from "@microsoft/signalr";
import type { VehiclePositionUpdate, DemandDensity, TripDistance } from "@/types";

const HUB_URL = import.meta.env.VITE_SIGNALR_HUB_URL ?? "http://localhost:5209/hubs/simulation";


export function useSignalR(onPositions: (updates: VehiclePositionUpdate[]) => void) {
  const connectionRef = useRef<signalR.HubConnection | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [isRunning, setIsRunning] = useState(false);

  useEffect(() => {
    const connection = new signalR.HubConnectionBuilder()
      .withUrl(HUB_URL)
      .withAutomaticReconnect()
      .build();

    connection.on("VehiclePositionsUpdated", (updates: VehiclePositionUpdate[]) => {
      onPositions(updates);
    });

    connection.on("SimulationStateChanged", (state: { running: boolean }) => {
      setIsRunning(state.running);
    });

    connection
      .start()
      .then(() => setIsConnected(true))
      .catch((err) => console.error("SignalR connection failed:", err));

    connectionRef.current = connection;

    return () => {
      connection.stop();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const start = useCallback(() => connectionRef.current?.invoke("StartSimulation"), []);
  const stop = useCallback(() => connectionRef.current?.invoke("StopSimulation"), []);
  const setParams = useCallback(
    (demand: DemandDensity, tripDistance: TripDistance) =>
      connectionRef.current?.invoke("SetSimulationParams", demand, tripDistance),
    []
  );

  return { isConnected, isRunning, start, stop, setParams };
}
