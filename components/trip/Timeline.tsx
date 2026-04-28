"use client";

import { CheckpointRow } from "./CheckpointRow";
import { AddStopButton } from "./AddStopButton";
import type { Checkpoint } from "@/lib/types";

interface TimelineProps {
  checkpoints: Checkpoint[];
  activeStopId: string | null;
  removingCheckpointId: string | null;
  onAddFirstStop: () => void;
  onStopClick: (id: string) => void;
  onRemoveStop: (id: string) => void;
  onAddStopAfter: (afterId: string) => void;
}

export function Timeline({
  checkpoints,
  activeStopId,
  removingCheckpointId,
  onAddFirstStop,
  onStopClick,
  onRemoveStop,
  onAddStopAfter,
}: TimelineProps) {
  if (checkpoints.length === 0) {
    return (
      <div className="px-4 pb-3">
        <div className="rounded-lg border border-dashed border-[var(--divider)] bg-[var(--bg-surface)] p-3">
          <p className="text-[13px] text-[var(--text-sec)]">
            No checkpoints added yet.
          </p>
          <div className="mt-2">
            <AddStopButton onClick={onAddFirstStop} />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="px-4">
      <AddStopButton onClick={() => onAddFirstStop()} />
      {checkpoints.map((cp, i) => (
        <div key={cp.id}>
          <CheckpointRow
            checkpoint={cp}
            isActive={cp.id === activeStopId}
            isLast={i === checkpoints.length - 1}
            isRemoving={removingCheckpointId === cp.id}
            onClick={() => onStopClick(cp.id)}
            onRemove={
              cp.type !== "origin" && cp.type !== "destination"
                ? () => onRemoveStop(cp.id)
                : undefined
            }
          />
          {i < checkpoints.length - 1 && (
            <AddStopButton onClick={() => onAddStopAfter(cp.id)} />
          )}
        </div>
      ))}
      <AddStopButton onClick={() => onAddStopAfter(checkpoints[checkpoints.length - 1].id)} />
    </div>
  );
}
