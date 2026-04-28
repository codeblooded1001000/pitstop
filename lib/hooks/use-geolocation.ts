"use client";

import { useCallback, useState } from "react";
import { reverseGeocode } from "@/lib/api";
import type { GeocodedPlace } from "@/lib/types";

interface GeolocationState {
  loading: boolean;
  error: string | null;
  place: GeocodedPlace | null;
}

export function useGeolocation() {
  const [state, setState] = useState<GeolocationState>({
    loading: false,
    error: null,
    place: null,
  });

  const locate = useCallback(async () => {
    if (!navigator.geolocation) {
      setState({ loading: false, error: "Geolocation not supported", place: null });
      return;
    }

    setState({ loading: true, error: null, place: null });

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          const place = await reverseGeocode(
            position.coords.latitude,
            position.coords.longitude
          );
          setState({ loading: false, error: null, place });
        } catch {
          setState({
            loading: false,
            error: "Couldn't find your location",
            place: null,
          });
        }
      },
      () => {
        setState({
          loading: false,
          error: "Location permission denied",
          place: null,
        });
      },
      { enableHighAccuracy: false, timeout: 10000 }
    );
  }, []);

  return { ...state, locate };
}
