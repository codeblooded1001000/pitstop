"use client";

import { Clock, Fuel, Milestone, Coffee } from "lucide-react";
import type { TripEstimateSummary } from "@/lib/types";

interface TripAtAGlanceProps {
  summary: TripEstimateSummary;
}

const ROWS = [
  {
    key: "drive",
    icon: Clock,
    label: "Drive time",
    getValue: (s: TripEstimateSummary) => s.driveTimeFormatted,
    getSub: () => "excl. stops",
  },
  {
    key: "fuel",
    icon: Fuel,
    label: "Fuel cost",
    getValue: (s: TripEstimateSummary) => s.fuelCost.formatted,
    getSub: (s: TripEstimateSummary) => s.fuelCost.subtitle,
  },
  {
    key: "toll",
    icon: Milestone,
    label: "Toll charges",
    getValue: (s: TripEstimateSummary) => s.tollCost.formatted,
    getSub: (s: TripEstimateSummary) => s.tollCost.subtitle,
  },
  {
    key: "break",
    icon: Coffee,
    label: "Break time",
    getValue: (s: TripEstimateSummary) => s.breakTime.formatted,
    getSub: (s: TripEstimateSummary) => s.breakTime.subtitle,
  },
] as const;

export function TripAtAGlance({ summary }: TripAtAGlanceProps) {
  return (
    <div role="region" aria-label="Trip at a glance">
      <p className="mb-2.5 text-[12px] font-medium uppercase tracking-[.8px] text-[var(--text-sec)]">
        TRIP AT A GLANCE
      </p>
      <div className="rounded-xl bg-[var(--bg-surface)]">
        {ROWS.map((row, i) => {
          const Icon = row.icon;
          return (
            <div
              key={row.key}
              className={`flex items-center gap-3 px-3 py-3 ${
                i < ROWS.length - 1
                  ? "border-b border-[var(--divider)]"
                  : ""
              }`}
            >
              <div className="flex h-[30px] w-[30px] items-center justify-center rounded-lg bg-[var(--blue-light)]">
                <Icon size={15} className="text-[var(--blue)]" />
              </div>
              <span className="flex-1 text-[13px] text-[var(--text-sec)]">
                {row.label}
              </span>
              <div className="text-right">
                <p className="text-[13px] font-medium text-[var(--text)]">
                  {row.getValue(summary)}
                </p>
                <p className="text-[11px] text-[var(--text-hint)]">
                  {row.getSub(summary)}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
