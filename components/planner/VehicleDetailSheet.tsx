"use client";

import { useState } from "react";
import { Search, Check } from "lucide-react";
import { BottomSheet } from "@/components/shared/BottomSheet";
import type { Vehicle } from "@/lib/types";

interface VehicleDetailSheetProps {
  open: boolean;
  onClose: () => void;
  vehicles: Vehicle[];
  selectedId: string;
  onSelect: (id: string) => void;
  typeFilter: string;
}

export function VehicleDetailSheet({
  open,
  onClose,
  vehicles,
  selectedId,
  onSelect,
  typeFilter,
}: VehicleDetailSheetProps) {
  const [query, setQuery] = useState("");

  const filtered = vehicles.filter((v) => {
    const matchesType =
      typeFilter === "PETROL"
        ? v.type === "PETROL" || v.type === "DIESEL"
        : v.type === typeFilter;
    const matchesQuery =
      !query || v.name.toLowerCase().includes(query.toLowerCase());
    return matchesType && matchesQuery;
  });

  return (
    <BottomSheet open={open} onClose={onClose} title="Select your vehicle">
      <div className="px-4 pb-3">
        <div className="relative">
          <Search
            size={16}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-hint)]"
          />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search vehicles..."
            className="h-9 w-full rounded-lg bg-[var(--input-bg)] pl-9 pr-3 text-[13px] text-[var(--text)] placeholder:text-[var(--text-hint)] focus:outline-none focus:ring-2 focus:ring-[var(--blue)]"
          />
        </div>
      </div>
      <div className="px-2 pb-4">
        {filtered.length === 0 ? (
          <p className="px-4 py-6 text-center text-[13px] text-[var(--text-hint)]">
            No vehicles found
          </p>
        ) : (
          filtered.map((v) => (
            <button
              key={v.id}
              onClick={() => {
                onSelect(v.id);
                onClose();
              }}
              className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 hover:bg-[var(--bg-surface)]"
            >
              <span className="flex-1 text-left text-[14px] text-[var(--text)]">
                {v.name}
              </span>
              {v.id === selectedId && (
                <Check size={16} className="text-[var(--blue)]" />
              )}
            </button>
          ))
        )}
      </div>
    </BottomSheet>
  );
}
