"use client";

interface FuelSliderProps {
  value: number;
  onChange: (value: number) => void;
  isEV: boolean;
  vehicleRange: number;
}

export function FuelSlider({ value, onChange, isEV, vehicleRange }: FuelSliderProps) {
  const levelColor = value > 30 ? "var(--green)" : "var(--red)";
  const estimatedRange = Math.round((vehicleRange * value) / 100);

  return (
    <div>
      <div className="mb-3 flex items-center justify-between">
        <span className="text-[12px] font-medium uppercase tracking-[.8px] text-[var(--text-sec)]">
          {isEV ? "CHARGE LEVEL" : "FUEL LEVEL"}
        </span>
        <span className="text-[14px] font-medium" style={{ color: levelColor }}>
          {value}%
        </span>
      </div>

      <div className="relative">
        <input
          type="range"
          min={5}
          max={100}
          step={1}
          value={value}
          onChange={(e) => onChange(Number(e.target.value))}
          className="w-full cursor-pointer"
          aria-label={isEV ? "Current charge level" : "Current fuel level"}
          style={{
            background: `linear-gradient(to right, ${levelColor} 0%, ${levelColor} ${value}%, var(--divider) ${value}%, var(--divider) 100%)`,
          }}
        />
      </div>

      <div className="mt-2 flex items-center justify-between text-[11px] text-[var(--text-hint)]">
        <span>Empty</span>
        <span>Range ~{estimatedRange} km</span>
        <span>Full</span>
      </div>
    </div>
  );
}
