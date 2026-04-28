import type { CheckpointType } from "@/lib/types";

export const FEEDBACK_FORM_URL = "https://forms.gle/pitstop-feedback";

export const MAPBOX_TOKEN = process.env.NEXT_PUBLIC_MAPBOX_TOKEN || "";

export const CHECKPOINT_COLORS: Record<CheckpointType, string> = {
  origin: "#1a73e8",
  fuel: "#f29900",
  food: "#e84393",
  rest: "#188038",
  ev: "#1a73e8",
  destination: "#d93025",
};

export const CHECKPOINT_LABELS: Record<CheckpointType, string> = {
  origin: "Origin",
  fuel: "Fuel Stop",
  food: "Food Break",
  rest: "Rest Stop",
  ev: "EV Charge",
  destination: "Destination",
};

export const VEHICLE_TYPE_LABELS: Record<string, string> = {
  PETROL: "Petrol/Diesel",
  DIESEL: "Petrol/Diesel",
  CNG: "CNG",
  EV: "Electric",
};

export const DEPARTURE_PRESETS = [
  { label: "Now", value: "now" },
  { label: "06:00", value: "06:00" },
  { label: "08:00", value: "08:00" },
  { label: "10:00", value: "10:00" },
];
