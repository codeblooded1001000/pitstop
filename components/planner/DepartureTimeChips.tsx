"use client";

import { useState } from "react";
import { DEPARTURE_PRESETS } from "@/lib/constants";

interface DepartureTimeChipsProps {
  value: string;
  onChange: (value: string) => void;
}

export function DepartureTimeChips({ value, onChange }: DepartureTimeChipsProps) {
  const [showCustom, setShowCustom] = useState(false);

  const handlePreset = (preset: string) => {
    setShowCustom(false);
    if (preset === "now") {
      onChange(new Date().toISOString());
    } else {
      const today = new Date();
      const [h, m] = preset.split(":").map(Number);
      today.setHours(h, m, 0, 0);
      if (today < new Date()) today.setDate(today.getDate() + 1);
      onChange(today.toISOString());
    }
  };

  const isActive = (preset: string) => {
    if (preset === "now" && !showCustom) {
      const diff = Math.abs(new Date().getTime() - new Date(value).getTime());
      return diff < 120_000;
    }
    if (showCustom) return false;
    const d = new Date(value);
    const [h, m] = preset.split(":").map(Number);
    return d.getHours() === h && d.getMinutes() === m;
  };

  return (
    <div>
      <p className="mb-2 text-[12px] font-medium uppercase tracking-[.8px] text-[var(--text-sec)]">
        DEPARTURE TIME
      </p>
      <div className="flex gap-2">
        {DEPARTURE_PRESETS.map((preset) => {
          const active = isActive(preset.value);
          return (
            <button
              key={preset.value}
              type="button"
              onClick={() => handlePreset(preset.value)}
              className={`rounded-full px-4 py-1.5 text-[13px] transition-all duration-150 ${
                active
                  ? "border border-[var(--blue)] bg-[var(--blue-light)] font-medium text-[var(--blue)]"
                  : "border border-[var(--divider)] bg-white text-[var(--text-sec)]"
              }`}
            >
              {preset.label}
            </button>
          );
        })}
      </div>
      <button
        type="button"
        onClick={() => setShowCustom(true)}
        className="mt-2 text-[12px] font-medium text-[var(--blue)] hover:underline"
      >
        Custom time
      </button>
      {showCustom && (
        <input
          type="datetime-local"
          value={
            value
              ? new Date(value).toISOString().slice(0, 16)
              : ""
          }
          onChange={(e) => {
            if (e.target.value) onChange(new Date(e.target.value).toISOString());
          }}
          className="mt-2 block h-9 w-full rounded-lg border border-[var(--divider)] bg-white px-3 text-[13px] text-[var(--text)] focus:outline-none focus:ring-2 focus:ring-[var(--blue)]"
        />
      )}
    </div>
  );
}
