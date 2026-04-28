"use client";

export function LoadingShimmer({ className = "" }: { className?: string }) {
  return (
    <div
      className={`animate-pulse rounded-lg bg-[var(--divider)] ${className}`}
    />
  );
}
