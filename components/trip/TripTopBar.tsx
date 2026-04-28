"use client";

import { ArrowLeft } from "lucide-react";
import { useRouter } from "next/navigation";
import type { TripPlanResponse } from "@/lib/types";

interface TripTopBarProps {
  trip: TripPlanResponse;
}

export function TripTopBar({ trip }: TripTopBarProps) {
  const router = useRouter();
  const stopsCount = trip.checkpoints.filter(
    (cp) => cp.type !== "origin" && cp.type !== "destination"
  ).length;

  return (
    <div className="flex min-h-[58px] items-start gap-2 border-b border-[var(--divider)] bg-white px-2.5 py-1.5 sm:px-3">
      <button
        onClick={() => router.push("/")}
        className="mt-0.5 rounded-full p-1 hover:bg-[var(--bg-surface)]"
        aria-label="Back to planner"
      >
        <ArrowLeft size={18} className="text-[var(--text)]" />
      </button>

      <div className="min-w-0 flex-1 space-y-0.5">
        <p className="text-[10px] font-medium uppercase tracking-wide text-[var(--text-hint)]">
          From
        </p>
        <p className="line-clamp-1 text-[12px] font-semibold leading-snug text-[var(--text)]">
          {trip.trip.origin.name}
        </p>
        <p className="text-[10px] font-medium uppercase tracking-wide text-[var(--text-hint)]">
          To
        </p>
        <p className="line-clamp-1 text-[12px] font-semibold leading-snug text-[var(--text)]">
          {trip.trip.destination.name}
        </p>
        <p className="truncate text-[10px] text-[var(--text-sec)]">
          {stopsCount} stops · {trip.trip.totalDuration} driving · {trip.trip.totalDistanceKm} km
        </p>
      </div>
    </div>
  );
}
