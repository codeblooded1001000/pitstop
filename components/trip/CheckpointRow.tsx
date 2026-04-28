"use client";

import { Loader2, X } from "lucide-react";
import { CHECKPOINT_COLORS, CHECKPOINT_LABELS } from "@/lib/constants";
import type { Checkpoint } from "@/lib/types";

interface CheckpointRowProps {
  checkpoint: Checkpoint;
  isActive: boolean;
  isLast: boolean;
  isRemoving?: boolean;
  onClick: () => void;
  onRemove?: () => void;
}

export function CheckpointRow({
  checkpoint,
  isActive,
  isLast,
  isRemoving = false,
  onClick,
  onRemove,
}: CheckpointRowProps) {
  const color = CHECKPOINT_COLORS[checkpoint.type] || "#1a73e8";
  const label = CHECKPOINT_LABELS[checkpoint.type] || checkpoint.type;
  const canRemove =
    checkpoint.type !== "origin" && checkpoint.type !== "destination";

  return (
    <div className="flex cursor-pointer" onClick={onClick}>
      <div className="flex w-[44px] flex-col items-center">
        <div
          className="flex h-[34px] w-[34px] items-center justify-center rounded-full transition-colors duration-200"
          style={{
            border: `2.5px solid ${color}`,
            background: isActive ? color : "transparent",
          }}
        >
          <CheckpointIcon type={checkpoint.type} active={isActive} color={color} />
        </div>
        {!isLast && (
          <div className="mt-1 w-[2px] flex-1 bg-[var(--divider)]" style={{ minHeight: 24 }} />
        )}
      </div>

      <div className="flex-1 pb-4 pl-3">
        <div className="flex items-start justify-between">
          <div className="flex-1 min-w-0">
            <p className="text-[14px] font-medium text-[var(--text)]">
              {checkpoint.name}
            </p>
          </div>
          <div className="flex items-center gap-2">
            {checkpoint.eta && (
              <span className="text-[13px] font-medium text-[var(--blue)]">
                {checkpoint.eta}
              </span>
            )}
            {canRemove && onRemove && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  if (isRemoving) return;
                  onRemove();
                }}
                disabled={isRemoving}
                className="flex h-[22px] w-[22px] items-center justify-center rounded-full bg-[var(--bg-surface)] hover:bg-[var(--divider)] disabled:opacity-60"
                aria-label={`Remove ${checkpoint.name}`}
              >
                {isRemoving ? (
                  <Loader2 size={13} className="animate-spin text-[var(--text-sec)]" />
                ) : (
                  <X size={13} className="text-[var(--text-sec)]" />
                )}
              </button>
            )}
          </div>
        </div>

        <div className="mt-1 flex flex-wrap items-center gap-2">
          <span
            className="rounded-[10px] px-[7px] py-[2px] text-[11px]"
            style={{
              color,
              background: `${color}1a`,
            }}
          >
            {label}
          </span>
          {checkpoint.duration && (
            <span className="text-[11px] text-[var(--text-sec)]">
              {checkpoint.duration} min recommended stop
            </span>
          )}
          <span className="text-[11px] text-[var(--text-hint)]">
            · km {Math.round(checkpoint.distanceFromOriginKm)}
          </span>
        </div>

        {isActive && (checkpoint.note || checkpoint.reasoning) && (
          <p className="mt-1 text-[12px] leading-relaxed text-[var(--text-sec)]">
            {checkpoint.note || checkpoint.reasoning}
          </p>
        )}
      </div>
    </div>
  );
}

function CheckpointIcon({
  type,
  active,
  color,
}: {
  type: string;
  active: boolean;
  color: string;
}) {
  const iconColor = active ? "white" : color;
  const size = 15;

  switch (type) {
    case "origin":
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={iconColor} strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round">
          <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
          <circle cx="12" cy="10" r="3" />
        </svg>
      );
    case "fuel":
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={iconColor} strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round">
          <line x1="3" x2="15" y1="22" y2="22" />
          <line x1="4" x2="14" y1="9" y2="9" />
          <path d="M14 22V4a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v18" />
          <path d="M14 13h2a2 2 0 0 1 2 2v2a2 2 0 0 0 2 2h0a2 2 0 0 0 2-2V9.83a2 2 0 0 0-.59-1.42L18 5" />
        </svg>
      );
    case "food":
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={iconColor} strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round">
          <path d="M16 2v20" />
          <path d="M16 8h5" />
          <path d="M21 2v6c0 1-1 2-2 2h-3" />
          <path d="M3 2v7c0 1.1.9 2 2 2h3c1.1 0 2-.9 2-2V2" />
          <path d="M7 2v20" />
        </svg>
      );
    case "rest":
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={iconColor} strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round">
          <path d="M17 8h1a4 4 0 1 1 0 8h-1" />
          <path d="M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4Z" />
          <line x1="6" x2="6" y1="2" y2="4" />
          <line x1="10" x2="10" y1="2" y2="4" />
          <line x1="14" x2="14" y1="2" y2="4" />
        </svg>
      );
    case "ev":
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={iconColor} strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round">
          <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
        </svg>
      );
    case "destination":
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={iconColor} strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round">
          <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
          <circle cx="12" cy="10" r="3" />
        </svg>
      );
    default:
      return null;
  }
}
