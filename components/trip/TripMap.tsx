"use client";

import { useEffect, useRef, useCallback } from "react";
import mapboxgl from "mapbox-gl";
import polyline from "@mapbox/polyline";
import { MAPBOX_TOKEN, CHECKPOINT_COLORS } from "@/lib/constants";
import type { Checkpoint, TripPlanResponse } from "@/lib/types";

interface TripMapProps {
  trip: TripPlanResponse;
  activeStopId: string | null;
  onMarkerClick: (id: string) => void;
}

export function TripMap({ trip, activeStopId, onMarkerClick }: TripMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<mapboxgl.Map | null>(null);
  const markersRef = useRef<mapboxgl.Marker[]>([]);

  const createMarkerEl = useCallback(
    (cp: Checkpoint, index: number, isActive: boolean) => {
      const color = CHECKPOINT_COLORS[cp.type] || "#1a73e8";
      const el = document.createElement("div");
      el.style.cursor = "pointer";

      if (cp.type === "origin" || cp.type === "destination") {
        el.innerHTML = `
          <div style="width:24px;height:24px;position:relative;display:flex;align-items:center;justify-content:center;">
            <div style="width:24px;height:24px;border-radius:50%;border:3px solid ${color};background:white;display:flex;align-items:center;justify-content:center;">
              <div style="width:10px;height:10px;border-radius:50%;background:${color};"></div>
            </div>
            ${isActive ? `<div style="position:absolute;width:36px;height:36px;border-radius:50%;background:${color};opacity:0.2;top:-6px;left:-6px;z-index:-1;"></div>` : ""}
          </div>
        `;
      } else {
        el.innerHTML = `
          <div style="width:28px;height:28px;position:relative;display:flex;align-items:center;justify-content:center;">
            <div style="width:28px;height:28px;border-radius:50%;background:${color};display:flex;align-items:center;justify-content:center;color:white;font-size:12px;font-weight:500;font-family:Roboto,sans-serif;">
              ${index}
            </div>
            ${isActive ? `<div style="position:absolute;width:40px;height:40px;border-radius:50%;background:${color};opacity:0.2;top:-6px;left:-6px;z-index:-1;"></div>` : ""}
          </div>
        `;
      }
      return el;
    },
    []
  );

  useEffect(() => {
    if (!containerRef.current || !MAPBOX_TOKEN) return;

    mapboxgl.accessToken = MAPBOX_TOKEN;
    const map = new mapboxgl.Map({
      container: containerRef.current,
      style: "mapbox://styles/mapbox/streets-v12",
      center: [trip.trip.origin.lng, trip.trip.origin.lat],
      zoom: 7,
      attributionControl: false,
    });

    map.addControl(new mapboxgl.NavigationControl({ showCompass: false }), "top-right");
    map.addControl(new mapboxgl.FullscreenControl(), "top-right");

    mapRef.current = map;

    map.on("load", () => {
      const coords = polyline
        .decode(trip.trip.encodedPolyline)
        .map(([lat, lng]) => [lng, lat] as [number, number]);

      map.addSource("route", {
        type: "geojson",
        data: {
          type: "Feature",
          properties: {},
          geometry: { type: "LineString", coordinates: coords },
        },
      });

      map.addLayer({
        id: "route-line",
        type: "line",
        source: "route",
        layout: { "line-join": "round", "line-cap": "round" },
        paint: {
          "line-color": "#1a73e8",
          "line-width": 4,
          "line-dasharray": [2, 2],
        },
      });

      const bounds = new mapboxgl.LngLatBounds();
      coords.forEach((c) => bounds.extend(c));
      map.fitBounds(bounds, { padding: 50 });
    });

    return () => {
      map.remove();
    };
  }, [trip.trip.encodedPolyline, trip.trip.origin.lat, trip.trip.origin.lng]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    markersRef.current.forEach((m) => m.remove());
    markersRef.current = [];

    let stopIndex = 0;
    trip.checkpoints.forEach((cp) => {
      const isActive = cp.id === activeStopId;
      if (cp.type !== "origin" && cp.type !== "destination") stopIndex++;

      const el = createMarkerEl(cp, stopIndex, isActive);
      el.addEventListener("click", () => onMarkerClick(cp.id));

      const marker = new mapboxgl.Marker({ element: el })
        .setLngLat([cp.lng, cp.lat])
        .addTo(map);

      markersRef.current.push(marker);
    });
  }, [trip.checkpoints, activeStopId, createMarkerEl, onMarkerClick]);

  return (
    <div className="relative h-[260px] w-full">
      {MAPBOX_TOKEN ? (
        <div ref={containerRef} className="h-full w-full" />
      ) : (
        <div className="flex h-full w-full items-center justify-center bg-[var(--bg-surface)]">
          <p className="text-sm text-[var(--text-hint)]">Map (set MAPBOX_TOKEN)</p>
        </div>
      )}
      <div className="absolute left-3 top-3 rounded-md bg-white px-2 py-1 text-[11px] text-[var(--text-sec)] shadow-sm">
        Default
      </div>
    </div>
  );
}
