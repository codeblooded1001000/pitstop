"use client";

import { Clock, Fuel } from "lucide-react";
import type { TripPlanResponse } from "@/lib/types";

interface TripSheetHeaderProps {
  trip: TripPlanResponse;
}

export function TripSheetHeader({ trip }: TripSheetHeaderProps) {
  const stopsCount = trip.checkpoints.filter(
    (cp) => cp.type !== "origin" && cp.type !== "destination"
  ).length;

  return (
    <div>
      <div className="flex justify-center pt-2 pb-1">
        <div className="h-1 w-9 rounded-full bg-[var(--divider)]" />
      </div>
      <div className="flex items-center justify-between px-4 pb-3">
        <p className="text-[14px] font-medium text-[var(--text)]">
          Your trip plan
        </p>
        <div className="flex gap-2">
          <div className="flex items-center gap-1 rounded-full bg-[var(--bg-surface)] px-2 py-1">
            <Clock size={12} className="text-[var(--text-sec)]" />
            <span className="text-[11px] text-[var(--text-sec)]">
              Arrive {trip.checkpoints[trip.checkpoints.length - 1]?.eta || ""}
            </span>
          </div>
          <div className="flex items-center gap-1 rounded-full bg-[var(--bg-surface)] px-2 py-1">
            <Fuel size={12} className="text-[var(--text-sec)]" />
            <span className="text-[11px] text-[var(--text-sec)]">
              {stopsCount} stops
            </span>
          </div>
        </div>
      </div>
      <div className="mx-4 border-b border-[var(--divider)]" />
    </div>
  );
}
