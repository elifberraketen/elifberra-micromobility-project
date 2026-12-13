export interface StationStatus {
  numBikesAvailable: number;
  numDocksAvailable: number;
  isRenting: boolean;
  isReturning: boolean;
  lastReported: string;
}

export interface Station {
  id: number;
  stationId: string;
  name: string;
  latitude: number;
  longitude: number;
  capacity: number;
  address: string;
  isElectricCompatible: boolean;
  latestStatus: StationStatus | null;
}

export interface StationDetail extends Omit<Station, "latestStatus"> {
  latestStatus: StationStatus | null;
  idleVehicleCount: number;
  dailyRentals: number;
}

export type VehicleType = "Bike" | "EBike" | "Scooter";
export type VehicleState = "Idle" | "InUse" | "Maintenance";

export interface Vehicle {
  id: number;
  vehicleId: string;
  type: VehicleType;
  state: VehicleState;
  currentLatitude: number;
  currentLongitude: number;
  currentStationId: number | null;
  batteryPercent: number | null;
  dailyDistanceKm: number;
}

export interface VehicleDetail extends Vehicle {
  originStationName: string | null;
  tripStartedAt: string | null;
}

export interface VehiclePositionUpdate {
  vehicleId: number;
  lat: number;
  lng: number;
  state: VehicleState;
  dailyDistanceKm: number;
}

export type DemandDensity = "low" | "medium" | "high";
export type TripDistance = "short" | "long" | "mixed";
