"use client";

import { useQuery } from "@tanstack/react-query";
import { estimateTrip } from "@/lib/api";
import { useDebouncedValue } from "./use-debounced-value";
import type { GeocodedPlace } from "@/lib/types";

interface EstimateInput {
  origin: GeocodedPlace | null;
  destination: GeocodedPlace | null;
  vehicleId: string;
  vehicleCategory: "PETROL" | "CNG" | "EV";
  fuelPercent: number;
  departureTime: string;
}

export function useTripEstimate(input: EstimateInput) {
  const debouncedFuel = useDebouncedValue(input.fuelPercent, 500);

  const enabled =
    !!input.origin &&
    !!input.destination &&
    !!input.vehicleId &&
    !!input.departureTime;

  return useQuery({
    queryKey: [
      "trip-estimate",
      input.origin?.placeId,
      input.destination?.placeId,
      input.vehicleId,
      input.vehicleCategory,
      debouncedFuel,
    ],
    queryFn: () =>
      estimateTrip({
        origin: {
          lat: input.origin!.lat,
          lng: input.origin!.lng,
          name: input.origin!.name,
        },
        destination: {
          lat: input.destination!.lat,
          lng: input.destination!.lng,
          name: input.destination!.name,
        },
        vehicleId: input.vehicleId,
        vehicleType: input.vehicleCategory,
        fuelPercent: debouncedFuel,
        departureTime: input.departureTime,
      }),
    enabled,
    staleTime: 0,
  });
}
