"use client";

import { Plus } from "lucide-react";

interface AddStopButtonProps {
  onClick: () => void;
}

export function AddStopButton({ onClick }: AddStopButtonProps) {
  return (
    <div className="ml-[44px] py-1">
      <button
        onClick={onClick}
        className="flex items-center gap-1.5 rounded-[20px] border-[1.5px] border-dashed border-[var(--divider)] bg-white px-3 py-1 text-[12px] font-medium text-[var(--blue)] transition hover:border-[var(--blue)] hover:bg-[var(--blue-light)]"
      >
        <Plus size={14} />
        Add stop here
      </button>
    </div>
  );
}
