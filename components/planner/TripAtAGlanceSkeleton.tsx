"use client";

import { LoadingShimmer } from "@/components/shared/LoadingShimmer";

export function TripAtAGlanceSkeleton() {
  return (
    <div>
      <div className="mb-2.5">
        <LoadingShimmer className="h-3 w-32" />
      </div>
      <div className="rounded-xl bg-[var(--bg-surface)] p-1">
        {[0, 1, 2, 3].map((i) => (
          <div
            key={i}
            className={`flex items-center gap-3 px-3 py-3 ${
              i < 3 ? "border-b border-[var(--divider)]" : ""
            }`}
          >
            <LoadingShimmer className="h-[30px] w-[30px] rounded-lg" />
            <LoadingShimmer className="h-3 w-20 flex-1" />
            <div className="space-y-1 text-right">
              <LoadingShimmer className="ml-auto h-3 w-14" />
              <LoadingShimmer className="ml-auto h-2.5 w-16" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
