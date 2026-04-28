"use client";

import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";
import { getNearbyCheckpoints } from "@/lib/api";
import { CHECKPOINT_COLORS, CHECKPOINT_LABELS } from "@/lib/constants";
import { BottomSheet } from "@/components/shared/BottomSheet";
import { LoadingShimmer } from "@/components/shared/LoadingShimmer";
import type { CheckpointType, NearbyCheckpoint } from "@/lib/types";

const FILTERS: { label: string; value: CheckpointType | "all" }[] = [
  { label: "All", value: "all" },
  { label: "Fuel", value: "fuel" },
  { label: "Food", value: "food" },
  { label: "Rest", value: "rest" },
  { label: "EV", value: "ev" },
];

interface AddStopSheetProps {
  open: boolean;
  onClose: () => void;
  tripId: string;
  afterCheckpointId: string;
  addingStopId: string | null;
  isAdding: boolean;
  onAdd: (stop: NearbyCheckpoint) => void;
}

export function AddStopSheet({
  open,
  onClose,
  tripId,
  afterCheckpointId,
  addingStopId,
  isAdding,
  onAdd,
}: AddStopSheetProps) {
  const [filter, setFilter] = useState<CheckpointType | "all">("all");
  const [search, setSearch] = useState("");

  const { data: stops, isLoading } = useQuery({
    queryKey: ["nearby-checkpoints", tripId],
    queryFn: () => getNearbyCheckpoints(tripId),
    enabled: open && !!tripId,
  });

  const filtered =
    stops?.filter((s) => {
      const typeMatch = filter === "all" || s.type === filter;
      const query = search.trim().toLowerCase();
      if (!query) return typeMatch;
      const text = `${s.name} ${s.fullAddress || ""} ${s.note || ""}`.toLowerCase();
      return typeMatch && text.includes(query);
    }) ?? [];

  return (
    <BottomSheet open={open} onClose={onClose} title="Add a stop">
      <div className="flex gap-2 overflow-x-auto px-4 pb-3">
        {FILTERS.map((f) => {
          const active = filter === f.value;
          return (
            <button
              key={f.value}
              onClick={() => setFilter(f.value)}
              className={`whitespace-nowrap rounded-full px-3 py-1.5 text-[12px] transition ${
                active
                  ? "border border-[var(--blue)] bg-[var(--blue-light)] text-[var(--blue)]"
                  : "border border-[var(--divider)] bg-white text-[var(--text-sec)]"
              }`}
            >
              {f.label}
            </button>
          );
        })}
      </div>
      <div className="px-4 pb-3">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search stops by name or address"
          className="h-9 w-full rounded-lg border border-[var(--divider)] bg-white px-3 text-[13px] text-[var(--text)] placeholder:text-[var(--text-hint)] focus:outline-none focus:ring-2 focus:ring-[var(--blue)]"
        />
      </div>

      {isLoading ? (
        <div className="space-y-3 px-4 pb-4">
          {[0, 1, 2].map((i) => (
            <LoadingShimmer key={i} className="h-16 w-full" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <p className="px-4 pb-6 text-center text-[13px] text-[var(--text-hint)]">
          No stops found nearby
        </p>
      ) : (
        <div className="pb-4">
          {filtered.map((stop) => {
            const color = CHECKPOINT_COLORS[stop.type] || "#1a73e8";
            const label = CHECKPOINT_LABELS[stop.type] || stop.type;
            return (
              <button
                key={stop.id}
                onClick={() => {
                  if (isAdding) return;
                  onAdd(stop);
                }}
                disabled={isAdding}
                className="flex w-full items-center gap-3 border-b border-[var(--divider)] px-4 py-3 text-left hover:bg-[var(--bg-surface)] disabled:opacity-70"
              >
                <div
                  className="flex h-9 w-9 items-center justify-center rounded-full"
                  style={{
                    border: `2px solid ${color}`,
                    background: `${color}1a`,
                  }}
                >
                  <StopIcon type={stop.type} color={color} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-[14px] font-medium text-[var(--text)]">
                    {stop.name}
                  </p>
                  {typeof stop.distanceFromRouteMeters === "number" && (
                    <p className="text-[12px] text-[var(--text-sec)]">
                      ~{((stop.distanceFromRouteMeters ?? 0) / 1000).toFixed(2)} km off route
                    </p>
                  )}
                  {stop.fullAddress && (
                    <p className="text-[12px] leading-relaxed break-words text-[var(--text-sec)]">
                      {stop.fullAddress}
                    </p>
                  )}
                  {stop.note && (
                    <p className="text-[12px] text-[var(--text-sec)]">
                      {stop.note}
                    </p>
                  )}
                </div>
                <div className="text-right">
                  <span
                    className="inline-block rounded-[10px] px-[7px] py-[2px] text-[11px]"
                    style={{ color, background: `${color}1a` }}
                  >
                    {label}
                  </span>
                  {isAdding && addingStopId === stop.id && (
                    <p className="mt-0.5 inline-flex items-center gap-1 text-[11px] text-[var(--text-sec)]">
                      <Loader2 size={11} className="animate-spin" />
                      Adding...
                    </p>
                  )}
                  {stop.duration && (
                    <p className="mt-0.5 text-[11px] text-[var(--text-sec)]">
                      {stop.duration} min recommended stop
                    </p>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      )}
    </BottomSheet>
  );
}

function StopIcon({ type, color }: { type: string; color: string }) {
  const s = 16;
  switch (type) {
    case "fuel":
      return <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><line x1="3" x2="15" y1="22" y2="22"/><line x1="4" x2="14" y1="9" y2="9"/><path d="M14 22V4a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v18"/><path d="M14 13h2a2 2 0 0 1 2 2v2a2 2 0 0 0 2 2h0a2 2 0 0 0 2-2V9.83a2 2 0 0 0-.59-1.42L18 5"/></svg>;
    case "food":
      return <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><path d="M16 2v20"/><path d="M16 8h5"/><path d="M21 2v6c0 1-1 2-2 2h-3"/><path d="M3 2v7c0 1.1.9 2 2 2h3c1.1 0 2-.9 2-2V2"/><path d="M7 2v20"/></svg>;
    case "rest":
      return <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><path d="M17 8h1a4 4 0 1 1 0 8h-1"/><path d="M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4Z"/><line x1="6" x2="6" y1="2" y2="4"/><line x1="10" x2="10" y1="2" y2="4"/><line x1="14" x2="14" y1="2" y2="4"/></svg>;
    case "ev":
      return <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>;
    default:
      return null;
  }
}
