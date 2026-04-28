"use client";

import { useCallback, useEffect, useReducer, useState } from "react";
import { useRouter } from "next/navigation";
import { useQuery, useQueryClient, useMutation } from "@tanstack/react-query";
import { Route, Loader2, AlertTriangle } from "lucide-react";
import { PlannerHeaderMap } from "@/components/planner/PlannerHeaderMap";
import { RouteCard } from "@/components/planner/RouteCard";
import { VehicleTypePicker } from "@/components/planner/VehicleTypePicker";
import { VehicleDetailSheet } from "@/components/planner/VehicleDetailSheet";
import { FuelSlider } from "@/components/planner/FuelSlider";
import { DepartureTimeChips } from "@/components/planner/DepartureTimeChips";
import { TripAtAGlance } from "@/components/planner/TripAtAGlance";
import { TripAtAGlanceSkeleton } from "@/components/planner/TripAtAGlanceSkeleton";
import { Toast } from "@/components/shared/Toast";
import { useGeolocation } from "@/lib/hooks/use-geolocation";
import { useTripEstimate } from "@/lib/hooks/use-trip-estimate";
import { getVehicles, planTrip } from "@/lib/api";
import type { GeocodedPlace, Vehicle } from "@/lib/types";

type VehicleCategory = "PETROL" | "CNG" | "EV";

interface PlannerState {
  origin: GeocodedPlace | null;
  destination: GeocodedPlace | null;
  vehicleCategory: VehicleCategory;
  vehicleId: string;
  fuelPercent: number;
  departureTime: string;
}

type PlannerAction =
  | { type: "SET_ORIGIN"; payload: GeocodedPlace | null }
  | { type: "SET_DESTINATION"; payload: GeocodedPlace | null }
  | { type: "SET_VEHICLE_CATEGORY"; payload: VehicleCategory }
  | { type: "SET_VEHICLE_ID"; payload: string }
  | { type: "SET_FUEL"; payload: number }
  | { type: "SET_DEPARTURE"; payload: string };

function reducer(state: PlannerState, action: PlannerAction): PlannerState {
  switch (action.type) {
    case "SET_ORIGIN":
      return { ...state, origin: action.payload };
    case "SET_DESTINATION":
      return { ...state, destination: action.payload };
    case "SET_VEHICLE_CATEGORY":
      return { ...state, vehicleCategory: action.payload, vehicleId: "" };
    case "SET_VEHICLE_ID":
      return { ...state, vehicleId: action.payload };
    case "SET_FUEL":
      return { ...state, fuelPercent: action.payload };
    case "SET_DEPARTURE":
      return { ...state, departureTime: action.payload };
  }
}

const LS_VEHICLE = "pitstop:lastVehicleId";
const LS_FUEL = "pitstop:lastFuelPercent";
const LS_DEPARTURE = "pitstop:lastDeparture";

export default function PlannerPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [toast, setToast] = useState<string | null>(null);
  const [vehicleSheetOpen, setVehicleSheetOpen] = useState(false);

  const [state, dispatch] = useReducer(reducer, {
    origin: null,
    destination: null,
    vehicleCategory: "PETROL",
    vehicleId: "",
    fuelPercent: 70,
    departureTime: new Date().toISOString(),
  });

  useEffect(() => {
    const savedVehicle = localStorage.getItem(LS_VEHICLE);
    const savedFuel = localStorage.getItem(LS_FUEL);
    const savedDep = localStorage.getItem(LS_DEPARTURE);
    if (savedVehicle) dispatch({ type: "SET_VEHICLE_ID", payload: savedVehicle });
    if (savedFuel) dispatch({ type: "SET_FUEL", payload: Number(savedFuel) });
    if (savedDep) dispatch({ type: "SET_DEPARTURE", payload: savedDep });
  }, []);

  const { data: vehicles = [], isLoading: vehiclesLoading } = useQuery({
    queryKey: ["vehicles"],
    queryFn: getVehicles,
  });

  const selectedVehicle = vehicles.find((v) => v.id === state.vehicleId);

  const estimate = useTripEstimate({
    origin: state.origin,
    destination: state.destination,
    vehicleId: state.vehicleId,
    vehicleCategory: state.vehicleCategory,
    fuelPercent: state.fuelPercent,
    departureTime: state.departureTime,
  });

  const estimateData = state.vehicleId ? estimate.data : undefined;
  const isTripTooShort = estimateData?.errorCode === "TRIP_TOO_SHORT";
  const estimateError = estimateData?.error;

  const planMutation = useMutation({
    mutationFn: () =>
      planTrip({
        origin: {
          lat: state.origin!.lat,
          lng: state.origin!.lng,
          name: state.origin!.name,
        },
        destination: {
          lat: state.destination!.lat,
          lng: state.destination!.lng,
          name: state.destination!.name,
        },
        vehicleId: state.vehicleId,
        vehicleType: state.vehicleCategory,
        fuelPercent: state.fuelPercent,
        departureTime: state.departureTime,
      }),
    onSuccess: (data) => {
      localStorage.setItem(LS_VEHICLE, state.vehicleId);
      localStorage.setItem(LS_FUEL, String(state.fuelPercent));
      localStorage.setItem(LS_DEPARTURE, state.departureTime);
      router.push(`/trip/${data.id}`);
    },
    onError: (err) => {
      setToast(err instanceof Error ? err.message : "Failed to plan trip");
    },
  });

  const geo = useGeolocation();

  const handleLocate = useCallback(() => {
    geo.locate();
  }, [geo]);

  useEffect(() => {
    if (geo.place) {
      dispatch({ type: "SET_ORIGIN", payload: geo.place });
    }
    if (geo.error) {
      setToast(geo.error);
    }
  }, [geo.place, geo.error]);

  const canPlan =
    !!state.origin &&
    !!state.destination &&
    !!state.vehicleId &&
    !isTripTooShort;

  return (
    <div className="min-h-screen bg-[var(--bg)]">
      <div className="mx-auto max-w-[480px]">
        <PlannerHeaderMap
          origin={state.origin}
          destination={state.destination}
          estimate={estimateData?.summary ?? null}
        />

        <RouteCard
          origin={state.origin}
          destination={state.destination}
          onOriginSelect={(p) => dispatch({ type: "SET_ORIGIN", payload: p })}
          onDestinationSelect={(p) => dispatch({ type: "SET_DESTINATION", payload: p })}
          onOriginClear={() => dispatch({ type: "SET_ORIGIN", payload: null })}
          onDestinationClear={() => dispatch({ type: "SET_DESTINATION", payload: null })}
          onLocate={handleLocate}
          isLocating={geo.loading}
          estimate={estimateData?.summary ?? null}
          estimateLoading={estimate.isLoading && !!state.vehicleId}
        />

        <div className="space-y-6 px-5 pt-5 pb-4">
          <div>
            <VehicleTypePicker
              value={state.vehicleCategory}
              onChange={(t) => {
                queryClient.removeQueries({ queryKey: ["trip-estimate"] });
                dispatch({ type: "SET_VEHICLE_CATEGORY", payload: t });
                const first = vehicles.find((v) =>
                  t === "PETROL"
                    ? v.type === "PETROL" || v.type === "DIESEL"
                    : v.type === t
                );
                if (first) {
                  dispatch({ type: "SET_VEHICLE_ID", payload: first.id });
                }
              }}
            />
            {vehiclesLoading ? (
              <p className="mt-2 text-[12px] text-[var(--text-hint)]">
                Loading vehicles...
              </p>
            ) : (
              <button
                onClick={() => setVehicleSheetOpen(true)}
                className="mt-2 text-[12px] font-medium text-[var(--blue)] hover:underline"
              >
                {selectedVehicle
                  ? `${selectedVehicle.name} — Edit details`
                  : "Select your vehicle"}
              </button>
            )}
          </div>

          <FuelSlider
            value={state.fuelPercent}
            onChange={(v) => dispatch({ type: "SET_FUEL", payload: v })}
            isEV={state.vehicleCategory === "EV"}
            vehicleRange={selectedVehicle?.realWorldRange ?? 500}
          />

          <DepartureTimeChips
            value={state.departureTime}
            onChange={(v) => dispatch({ type: "SET_DEPARTURE", payload: v })}
          />

          {estimate.isLoading && state.vehicleId && <TripAtAGlanceSkeleton />}
          {estimateData?.summary && !estimateData.errorCode && (
            <TripAtAGlance summary={estimateData.summary} />
          )}

          {isTripTooShort && (
            <div className="flex items-start gap-2 rounded-lg border border-[var(--orange)] bg-[#fff8e1] p-3">
              <AlertTriangle size={16} className="mt-0.5 shrink-0 text-[var(--orange)]" />
              <div>
                <p className="text-[13px] text-[var(--text)]">
                  {estimateError || "This trip is too short for Pitstop."}
                </p>
                <a
                  href={
                    estimateData?.googleMapsUrl ||
                    `https://www.google.com/maps/dir/?api=1&origin=${state.origin?.lat},${state.origin?.lng}&destination=${state.destination?.lat},${state.destination?.lng}`
                  }
                  target="_blank"
                  rel="noreferrer"
                  className="mt-1 inline-block text-[12px] font-medium text-[var(--blue)] hover:underline"
                >
                  Open in Google Maps instead
                </a>
              </div>
            </div>
          )}
        </div>

        <div className="sticky bottom-0 z-30 border-t border-[var(--divider)] bg-[var(--bg)]/95 px-4 pb-[max(44px,env(safe-area-inset-bottom))] pt-3 backdrop-blur">
          <button
            onClick={() => planMutation.mutate()}
            disabled={!canPlan || planMutation.isPending}
            className={`flex w-full items-center justify-center gap-2 rounded-[10px] px-4 py-3.5 text-[15px] font-medium text-white shadow-[0_1px_3px_rgba(26,115,232,.4)] transition ${
              canPlan && !planMutation.isPending
                ? "bg-[var(--blue)] hover:bg-[#1766cc]"
                : "bg-[#5b94e8] cursor-not-allowed"
            }`}
          >
            {planMutation.isPending ? (
              <>
                <Loader2 size={18} className="animate-spin" />
                Planning your trip…
              </>
            ) : (
              <>
                <Route size={18} />
                Plan my trip
              </>
            )}
          </button>
          <p className="mt-3 text-center text-[12px] text-[var(--text-hint)]">
            Long drives, broken down beautifully.
          </p>
        </div>
      </div>

      <VehicleDetailSheet
        open={vehicleSheetOpen}
        onClose={() => setVehicleSheetOpen(false)}
        vehicles={vehicles}
        selectedId={state.vehicleId}
        onSelect={(id) => dispatch({ type: "SET_VEHICLE_ID", payload: id })}
        typeFilter={state.vehicleCategory}
      />

      {toast && <Toast message={toast} onClose={() => setToast(null)} />}
    </div>
  );
}
