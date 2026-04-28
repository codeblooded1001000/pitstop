"use client";

import { Fuel, Flame, Zap } from "lucide-react";

type VehicleCategory = "PETROL" | "CNG" | "EV";

interface VehicleTypePickerProps {
  value: VehicleCategory;
  onChange: (type: VehicleCategory) => void;
}

const OPTIONS: { type: VehicleCategory; label: string; icon: typeof Fuel }[] = [
  { type: "PETROL", label: "Petrol/Diesel", icon: Fuel },
  { type: "CNG", label: "CNG", icon: Flame },
  { type: "EV", label: "Electric", icon: Zap },
];

export function VehicleTypePicker({ value, onChange }: VehicleTypePickerProps) {
  return (
    <div className="flex gap-3">
      {OPTIONS.map(({ type, label, icon: Icon }) => {
        const active = value === type;
        return (
          <button
            key={type}
            type="button"
            onClick={() => onChange(type)}
            aria-pressed={active}
            className={`flex flex-1 flex-col items-center gap-1.5 rounded-[10px] py-2.5 px-1.5 transition-all duration-150 ${
              active
                ? "border-2 border-[var(--blue)] bg-[var(--blue-light)]"
                : "border-[1.5px] border-[var(--divider)] bg-white"
            }`}
          >
            <Icon
              size={22}
              className={active ? "text-[var(--blue)]" : "text-[var(--text-sec)]"}
            />
            <span
              className={`text-[11px] ${
                active
                  ? "font-medium text-[var(--blue)]"
                  : "text-[var(--text-sec)]"
              }`}
            >
              {label}
            </span>
          </button>
        );
      })}
    </div>
  );
}
