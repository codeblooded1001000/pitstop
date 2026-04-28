"use client";

import { useEffect, useRef } from "react";
import mapboxgl from "mapbox-gl";
import polyline from "@mapbox/polyline";
import { PitstopWordmark } from "@/components/brand/PitstopWordmark";
import { MAPBOX_TOKEN } from "@/lib/constants";
import type { GeocodedPlace, TripEstimateSummary } from "@/lib/types";

interface PlannerHeaderMapProps {
  origin: GeocodedPlace | null;
  destination: GeocodedPlace | null;
  estimate: TripEstimateSummary | null;
}

export function PlannerHeaderMap({ origin, destination, estimate }: PlannerHeaderMapProps) {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<mapboxgl.Map | null>(null);

  useEffect(() => {
    if (!mapContainerRef.current || !MAPBOX_TOKEN) return;

    mapboxgl.accessToken = MAPBOX_TOKEN;
    const map = new mapboxgl.Map({
      container: mapContainerRef.current,
      style: "mapbox://styles/mapbox/streets-v12",
      center: [77.209, 28.6139],
      zoom: 5,
      attributionControl: false,
    });

    map.addControl(new mapboxgl.NavigationControl({ showCompass: false }), "top-right");
    map.addControl(new mapboxgl.FullscreenControl(), "top-right");

    mapRef.current = map;
    return () => {
      map.remove();
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    const updateMapOverlays = () => {
      const pointFeatures: Array<Record<string, unknown>> = [];

      if (origin) {
        pointFeatures.push({
          type: "Feature",
          properties: { kind: "origin" },
          geometry: { type: "Point", coordinates: [origin.lng, origin.lat] },
        });
      }

      if (destination) {
        pointFeatures.push({
          type: "Feature",
          properties: { kind: "destination" },
          geometry: { type: "Point", coordinates: [destination.lng, destination.lat] },
        });
      }

      const pointsData = {
        type: "FeatureCollection",
        features: pointFeatures,
      };

      if (map.getSource("planner-points")) {
        (map.getSource("planner-points") as mapboxgl.GeoJSONSource).setData(pointsData as never);
      } else {
        map.addSource("planner-points", {
          type: "geojson",
          data: pointsData as never,
        });
      }

      if (!map.getLayer("planner-point-ring")) {
        map.addLayer({
          id: "planner-point-ring",
          type: "circle",
          source: "planner-points",
          paint: {
            "circle-radius": 8,
            "circle-color": "#ffffff",
            "circle-stroke-width": 2,
            "circle-stroke-color": [
              "match",
              ["get", "kind"],
              "origin",
              "#1A7F5A",
              "destination",
              "#111827",
              "#1A7F5A",
            ],
          },
        });
      }

      if (!map.getLayer("planner-point-core")) {
        map.addLayer({
          id: "planner-point-core",
          type: "circle",
          source: "planner-points",
          paint: {
            "circle-radius": 4,
            "circle-color": [
              "match",
              ["get", "kind"],
              "origin",
              "#1A7F5A",
              "destination",
              "#111827",
              "#1A7F5A",
            ],
          },
        });
      }

      let routeCoords: [number, number][] = [];
      if (origin && destination) {
        routeCoords = [
          [origin.lng, origin.lat],
          [destination.lng, destination.lat],
        ];

        if (estimate?.encodedPolyline) {
          try {
            const decoded = polyline
              .decode(estimate.encodedPolyline)
              .map(([lat, lng]: [number, number]) => [lng, lat] as [number, number]);
            if (decoded.length > 1) routeCoords = decoded;
          } catch {
            // Keep straight fallback line when encoded polyline cannot be decoded.
          }
        }
      }

      if (routeCoords.length >= 2) {
        const routeData = {
          type: "Feature",
          properties: {},
          geometry: { type: "LineString", coordinates: routeCoords },
        };

        if (map.getSource("route")) {
          (map.getSource("route") as mapboxgl.GeoJSONSource).setData(routeData as never);
        } else {
          map.addSource("route", {
            type: "geojson",
            data: routeData as never,
          });
        }

        if (!map.getLayer("route-line")) {
          map.addLayer({
            id: "route-line",
            type: "line",
            source: "route",
            layout: { "line-join": "round", "line-cap": "round" },
            paint: { "line-color": "#1a73e8", "line-width": 4, "line-opacity": 0.85 },
          });
        }
      } else if (map.getLayer("route-line") && map.getSource("route")) {
        map.removeLayer("route-line");
        map.removeSource("route");
      }

      if (origin && destination) {
        const bounds = new mapboxgl.LngLatBounds();
        routeCoords.forEach((coord) => bounds.extend(coord));
        map.fitBounds(bounds, { padding: 40, duration: 600 });
      } else if (origin) {
        map.flyTo({ center: [origin.lng, origin.lat], zoom: 13, duration: 600 });
      }
    };

    if (map.isStyleLoaded()) {
      updateMapOverlays();
      return;
    }

    map.once("load", updateMapOverlays);
    return () => {
      map.off("load", updateMapOverlays);
    };
  }, [origin, destination, estimate?.encodedPolyline]);

  return (
    <div className="relative z-0 h-[180px] w-full overflow-hidden">
      {MAPBOX_TOKEN ? (
        <div ref={mapContainerRef} className="h-full w-full" />
      ) : (
        <div className="flex h-full w-full items-center justify-center bg-[var(--bg-surface)]">
          <p className="text-sm text-[var(--text-hint)]">Map preview</p>
        </div>
      )}
      <div
        className="pointer-events-none absolute bottom-0 left-0 right-0 h-12"
        style={{
          background: "linear-gradient(transparent, var(--bg))",
        }}
      />
      <div className="pointer-events-none absolute left-4 top-4 z-20">
        <PitstopWordmark />
      </div>
    </div>
  );
}
