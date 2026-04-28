"use client";

import { useCallback, useState } from "react";
import { useParams } from "next/navigation";
import { TripTopBar } from "@/components/trip/TripTopBar";
import { TripMap } from "@/components/trip/TripMap";
import { TripSheetHeader } from "@/components/trip/TripSheetHeader";
import { Timeline } from "@/components/trip/Timeline";
import { AddStopSheet } from "@/components/trip/AddStopSheet";
import { FeedbackStrip } from "@/components/trip/FeedbackStrip";
import { OpenInGoogleMapsCTA } from "@/components/trip/OpenInGoogleMapsCTA";
import { Toast } from "@/components/shared/Toast";
import { LoadingShimmer } from "@/components/shared/LoadingShimmer";
import { useTripPlan } from "@/lib/hooks/use-trip-plan";
import type { NearbyCheckpoint } from "@/lib/types";

export default function TripPage() {
  const params = useParams();
  const tripId = params.tripPlanId as string;

  const {
    trip,
    isLoading,
    error,
    addCheckpoint,
    removeCheckpoint,
  } = useTripPlan(tripId);

  const [activeStopId, setActiveStopId] = useState<string | null>(null);
  const [addAfter, setAddAfter] = useState<string | null>(null);
  const [addingStopId, setAddingStopId] = useState<string | null>(null);
  const [removingCheckpointId, setRemovingCheckpointId] = useState<string | null>(null);
  const [toast, setToast] = useState<{ message: string; undo?: () => void } | null>(null);

  const handleRemoveStop = useCallback(
    async (checkpointId: string) => {
      try {
        setRemovingCheckpointId(checkpointId);
        await removeCheckpoint(checkpointId);
        setToast({
          message: "Stop removed",
          undo: () => {
            // Re-fetch will restore on error; undo is best-effort
          },
        });
      } finally {
        setRemovingCheckpointId(null);
      }
    },
    [removeCheckpoint]
  );

  const handleAddStop = useCallback(
    async (stop: NearbyCheckpoint) => {
      const afterCheckpointId = addAfter || "origin";
      try {
        setAddingStopId(stop.id);
        await addCheckpoint({
          type: stop.type,
          afterCheckpointId,
          lat: stop.lat,
          lng: stop.lng,
          name: stop.name,
        });
        setAddAfter(null);
        setToast({ message: `Added ${stop.name}` });
      } finally {
        setAddingStopId(null);
      }
    },
    [addAfter, addCheckpoint]
  );

  const handleMarkerClick = useCallback((id: string) => {
    setActiveStopId((prev) => (prev === id ? null : id));
  }, []);

  if (isLoading) {
    return (
      <div className="flex min-h-screen flex-col bg-[var(--bg)]">
        <div className="h-[50px] border-b border-[var(--divider)] bg-white" />
        <LoadingShimmer className="h-[260px] w-full" />
        <div className="space-y-3 p-4">
          {[0, 1, 2, 3].map((i) => (
            <LoadingShimmer key={i} className="h-16 w-full rounded-lg" />
          ))}
        </div>
      </div>
    );
  }

  if (error || !trip) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[var(--bg)] p-4">
        <div className="w-full max-w-[380px] rounded-xl bg-white p-6 shadow-md">
          <p className="text-[15px] font-medium text-[var(--red)]">
            {error instanceof Error ? error.message : "Failed to load trip"}
          </p>
          <a
            href="/"
            className="mt-4 inline-block text-[13px] font-medium text-[var(--blue)] hover:underline"
          >
            Back to planner
          </a>
        </div>
      </div>
    );
  }

  const originParam = `${trip.trip.origin.lat},${trip.trip.origin.lng}`;
  const destinationParam = `${trip.trip.destination.lat},${trip.trip.destination.lng}`;
  const waypointCoords = trip.checkpoints
    .filter((cp) => cp.type !== "origin" && cp.type !== "destination")
    .map((cp) => `${cp.lat},${cp.lng}`);
  const waypointParam = waypointCoords.length
    ? `&waypoints=${encodeURIComponent(waypointCoords.join("|"))}`
    : "";
  const googleMapsLatLngUrl = `https://www.google.com/maps/dir/?api=1&origin=${originParam}&destination=${destinationParam}${waypointParam}&travelmode=driving`;

  return (
    <div className="flex min-h-screen flex-col bg-[var(--bg)]">
      <TripTopBar trip={trip} />

      <TripMap
        trip={trip}
        activeStopId={activeStopId}
        onMarkerClick={handleMarkerClick}
      />

      <div className="flex-1 bg-white">
        <TripSheetHeader trip={trip} />

        <div className="pt-3">
          <Timeline
            checkpoints={trip.checkpoints}
            activeStopId={activeStopId}
            removingCheckpointId={removingCheckpointId}
            onAddFirstStop={() => setAddAfter("origin")}
            onStopClick={handleMarkerClick}
            onRemoveStop={handleRemoveStop}
            onAddStopAfter={(afterId) => setAddAfter(afterId)}
          />
        </div>

        <FeedbackStrip />
        <OpenInGoogleMapsCTA url={googleMapsLatLngUrl} />
      </div>

      <AddStopSheet
        open={!!addAfter}
        onClose={() => setAddAfter(null)}
        tripId={tripId}
        afterCheckpointId={addAfter || ""}
        addingStopId={addingStopId}
        isAdding={addingStopId !== null}
        onAdd={handleAddStop}
      />

      {toast && (
        <Toast
          message={toast.message}
          action={
            toast.undo
              ? { label: "Undo", onClick: toast.undo }
              : undefined
          }
          onClose={() => setToast(null)}
        />
      )}
    </div>
  );
}
