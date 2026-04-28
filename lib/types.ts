export type VehicleType = "PETROL" | "DIESEL" | "CNG" | "EV";

export interface Vehicle {
  id: string;
  name: string;
  type: VehicleType;
  realWorldRange: number;
  thumbnailUrl?: string;
}

export interface PlaceAutocompleteResult {
  placeId: string;
  description: string;
  mainText: string;
  secondaryText: string;
}

export interface GeocodedPlace {
  placeId: string;
  name: string;
  lat: number;
  lng: number;
  formattedAddress: string;
}

export interface TripEstimateRequest {
  origin: { lat: number; lng: number; name: string };
  destination: { lat: number; lng: number; name: string };
  vehicleId: string;
  fuelPercent: number;
  vehicleType: "PETROL" | "DIESEL" | "EV" | "HYBRID" | "CNG";
  departureTime: string;
}

export interface TripEstimateSummary {
  driveTimeFormatted: string;
  totalDistanceKm: number;
  highway: string;
  fuelCost: { formatted: string; subtitle: string };
  tollCost: { formatted: string; subtitle: string };
  breakTime: { formatted: string; subtitle: string };
  encodedPolyline?: string;
}

export interface TripEstimateResponse {
  summary?: TripEstimateSummary;
  error?: string;
  errorCode?: "TRIP_TOO_SHORT" | "NO_ROUTE";
  totalDistanceKm?: number;
  googleMapsUrl?: string;
}

export type CheckpointType =
  | "origin"
  | "fuel"
  | "food"
  | "rest"
  | "ev"
  | "destination";

export interface Checkpoint {
  id: string;
  name: string;
  type: CheckpointType;
  lat: number;
  lng: number;
  distanceFromOriginKm: number;
  eta: string;
  duration?: number;
  note?: string;
  reasoning?: string;
}

export interface TripPlanRequest {
  origin: { lat: number; lng: number; name: string };
  destination: { lat: number; lng: number; name: string };
  vehicleId: string;
  fuelPercent: number;
  vehicleType: "PETROL" | "DIESEL" | "EV" | "HYBRID" | "CNG";
  departureTime: string;
}

export interface TripPlanResponse {
  id: string;
  trip: {
    origin: { name: string; lat: number; lng: number };
    destination: { name: string; lat: number; lng: number };
    totalDistanceKm: number;
    totalDuration: string;
    encodedPolyline: string;
    googleMapsUrl: string;
  };
  checkpoints: Checkpoint[];
}

export interface NearbyCheckpoint {
  id: string;
  name: string;
  type: CheckpointType;
  lat: number;
  lng: number;
  fullAddress?: string;
  note?: string;
  duration?: number;
  distanceFromOriginKm?: number;
  distanceFromRouteMeters?: number;
  between?: {
    previousCheckpointId: string;
    previousCheckpointName: string;
    distanceFromPreviousCheckpointKm: number;
    nextCheckpointId: string;
    nextCheckpointName: string;
    distanceToNextCheckpointKm: number;
  };
}

export interface FeedbackRequest {
  checkpointId: string;
  reason: string;
  comment?: string;
}
