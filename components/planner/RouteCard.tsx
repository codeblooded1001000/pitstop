"use client";

import {
  CircleDot,
  MapPin,
  LocateFixed,
  Ruler,
  Clock,
  Milestone,
  Loader2,
} from "lucide-react";
import { PlaceSearchInput } from "./PlaceSearchInput";
import { LoadingShimmer } from "@/components/shared/LoadingShimmer";
import type { GeocodedPlace, TripEstimateSummary } from "@/lib/types";

interface RouteCardProps {
  origin: GeocodedPlace | null;
  destination: GeocodedPlace | null;
  onOriginSelect: (place: GeocodedPlace) => void;
  onDestinationSelect: (place: GeocodedPlace) => void;
  onOriginClear: () => void;
  onDestinationClear: () => void;
  onLocate: () => void;
  isLocating: boolean;
  estimate: TripEstimateSummary | null;
  estimateLoading: boolean;
}

export function RouteCard({
  origin,
  destination,
  onOriginSelect,
  onDestinationSelect,
  onOriginClear,
  onDestinationClear,
  onLocate,
  isLocating,
  estimate,
  estimateLoading,
}: RouteCardProps) {
  return (
    <div
      className="relative z-20 -mt-5 mx-4 rounded-xl bg-white p-4"
      style={{ boxShadow: "var(--shadow-md)" }}
    >
      <div className="space-y-0">
        <div className="flex items-center gap-3">
          <CircleDot size={18} className="shrink-0 text-[var(--blue)]" />
          <div className="flex-1">
            <p className="text-[12px] text-[var(--text-sec)]">From</p>
            <PlaceSearchInput
              value={origin}
              onSelect={onOriginSelect}
              onClear={onOriginClear}
              placeholder="Enter origin"
            />
          </div>
          <button
            onClick={onLocate}
            disabled={isLocating}
            className="shrink-0 p-1 text-[var(--text-hint)] hover:text-[var(--blue)]"
            aria-label="Use current location"
          >
            {isLocating ? (
              <Loader2 size={18} className="animate-spin" />
            ) : (
              <LocateFixed size={18} />
            )}
          </button>
        </div>

        <div className="my-2 ml-[9px] h-4 w-[1px] bg-[var(--divider)]" />

        <div className="flex items-center gap-3">
          <MapPin size={18} className="shrink-0 text-[var(--red)]" />
          <div className="flex-1">
            <p className="text-[12px] text-[var(--text-sec)]">To</p>
            <PlaceSearchInput
              value={destination}
              onSelect={onDestinationSelect}
              onClear={onDestinationClear}
              placeholder="Enter destination"
            />
          </div>
        </div>
      </div>

      <div className="mt-3 flex gap-2 overflow-x-auto border-t border-[var(--divider)] pt-3">
        {estimateLoading ? (
          <>
            <LoadingShimmer className="h-7 w-20" />
            <LoadingShimmer className="h-7 w-20" />
            <LoadingShimmer className="h-7 w-16" />
          </>
        ) : estimate ? (
          <>
            <div className="flex items-center gap-1.5 rounded-full bg-[var(--bg-surface)] px-3 py-1">
              <Ruler size={13} className="text-[var(--text-sec)]" />
              <span className="text-[12px] text-[var(--text-sec)]">
                {estimate.totalDistanceKm} km
              </span>
            </div>
            <div className="flex items-center gap-1.5 rounded-full bg-[var(--bg-surface)] px-3 py-1">
              <Clock size={13} className="text-[var(--text-sec)]" />
              <span className="text-[12px] text-[var(--text-sec)]">
                ~{estimate.driveTimeFormatted}
              </span>
            </div>
            {estimate.highway && (
              <div className="flex items-center gap-1.5 rounded-full bg-[var(--blue-light)] px-3 py-1">
                <Milestone size={13} className="text-[var(--blue)]" />
                <span className="text-[12px] font-medium text-[var(--blue)]">
                  {estimate.highway}
                </span>
              </div>
            )}
          </>
        ) : null}
      </div>
    </div>
  );
}
