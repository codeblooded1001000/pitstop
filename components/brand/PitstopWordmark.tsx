"use client";

import { Navigation } from "lucide-react";

export function PitstopWordmark() {
  return (
    <div className="flex items-center gap-2">
      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--blue)]">
        <Navigation size={16} className="text-white" />
      </div>
      <span
        className="text-[17px] font-bold text-white"
        style={{ textShadow: "0 1px 3px rgba(0,0,0,.4)" }}
      >
        Pitstop
      </span>
    </div>
  );
}
