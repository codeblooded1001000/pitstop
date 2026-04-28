"use client";

import { ExternalLink } from "lucide-react";

interface OpenInGoogleMapsCTAProps {
  url: string;
}

export function OpenInGoogleMapsCTA({ url }: OpenInGoogleMapsCTAProps) {
  return (
    <div className="sticky bottom-0 z-30 border-t border-[var(--divider)] bg-white/95 px-4 pb-[max(44px,env(safe-area-inset-bottom))] pt-3 backdrop-blur">
      <a
        href={url}
        target="_blank"
        rel="noreferrer"
        className="flex w-full items-center justify-center gap-2 rounded-[10px] bg-[var(--blue)] px-4 py-3.5 text-[15px] font-medium text-white shadow-[0_1px_3px_rgba(26,115,232,.4)] transition hover:bg-[#1766cc]"
      >
        <ExternalLink size={18} />
        Start my trip
      </a>
    </div>
  );
}
