"use client";

import { useCallback, useRef, useState } from "react";
import { autocompletePlace, geocodePlace } from "@/lib/api";
import type { PlaceAutocompleteResult, GeocodedPlace } from "@/lib/types";

export function usePlaceSearch() {
  const [results, setResults] = useState<PlaceAutocompleteResult[]>([]);
  const [loading, setLoading] = useState(false);
  const sessionTokenRef = useRef(crypto.randomUUID());

  const search = useCallback(async (input: string) => {
    if (input.length < 2) {
      setResults([]);
      return;
    }
    setLoading(true);
    try {
      const data = await autocompletePlace(input, sessionTokenRef.current);
      setResults(data);
    } catch {
      setResults([]);
    } finally {
      setLoading(false);
    }
  }, []);

  const select = useCallback(
    async (placeId: string): Promise<GeocodedPlace> => {
      const place = await geocodePlace(placeId);
      sessionTokenRef.current = crypto.randomUUID();
      setResults([]);
      return place;
    },
    []
  );

  const clear = useCallback(() => {
    setResults([]);
  }, []);

  return { results, loading, search, select, clear };
}
