"use client";

import { ThumbsUp, ThumbsDown } from "lucide-react";
import { FEEDBACK_FORM_URL } from "@/lib/constants";

export function FeedbackStrip() {
  return (
    <div className="flex items-center justify-center gap-1 py-3 text-[12px] text-[var(--text-hint)]">
      <span>Was this helpful?</span>
      <button className="rounded p-1 hover:bg-[var(--bg-surface)]" aria-label="Helpful">
        <ThumbsUp size={14} />
      </button>
      <button className="rounded p-1 hover:bg-[var(--bg-surface)]" aria-label="Not helpful">
        <ThumbsDown size={14} />
      </button>
      <span>·</span>
      <a
        href={FEEDBACK_FORM_URL}
        target="_blank"
        rel="noreferrer"
        className="text-[var(--blue)] hover:underline"
      >
        Send feedback
      </a>
    </div>
  );
}
