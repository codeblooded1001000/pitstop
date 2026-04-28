"use client";

import { useEffect, useRef } from "react";
import { X } from "lucide-react";

interface BottomSheetProps {
  open: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
}

export function BottomSheet({ open, onClose, title, children }: BottomSheetProps) {
  const sheetRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (open) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50">
      <div
        className="absolute inset-0 bg-black/30"
        onClick={onClose}
      />
      <div
        ref={sheetRef}
        className="absolute bottom-0 left-0 right-0 max-h-[70vh] overflow-hidden rounded-t-[18px] bg-[var(--bg-sheet)] shadow-lg"
        style={{ animation: "slideUp 250ms ease-out" }}
      >
        <div className="flex justify-center pt-3 pb-1">
          <div className="h-1 w-9 rounded-full bg-[var(--divider)]" />
        </div>
        <div className="flex items-center justify-between px-4 pb-3">
          <h3 className="text-[15px] font-medium text-[var(--text)]">
            {title}
          </h3>
          <button
            onClick={onClose}
            className="rounded-full p-1 hover:bg-[var(--bg-surface)]"
          >
            <X size={18} className="text-[var(--text-sec)]" />
          </button>
        </div>
        <div className="overflow-y-auto" style={{ maxHeight: "calc(70vh - 60px)" }}>
          {children}
        </div>
      </div>
      <style jsx>{`
        @keyframes slideUp {
          from { transform: translateY(100%); }
          to { transform: translateY(0); }
        }
      `}</style>
    </div>
  );
}
