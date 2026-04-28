"use client";

import { useEffect, useState } from "react";
import { X } from "lucide-react";

interface ToastProps {
  message: string;
  action?: { label: string; onClick: () => void };
  onClose: () => void;
  duration?: number;
}

export function Toast({ message, action, onClose, duration = 4000 }: ToastProps) {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setVisible(false);
      setTimeout(onClose, 200);
    }, duration);
    return () => clearTimeout(timer);
  }, [duration, onClose]);

  return (
    <div
      className={`fixed bottom-6 left-4 right-4 z-50 mx-auto max-w-[380px] rounded-lg bg-[var(--text)] px-4 py-3 text-sm text-white shadow-md transition-all duration-200 ${
        visible ? "translate-y-0 opacity-100" : "translate-y-2 opacity-0"
      }`}
    >
      <div className="flex items-center gap-3">
        <span className="flex-1">{message}</span>
        {action && (
          <button
            onClick={action.onClick}
            className="font-medium text-[var(--blue-light)] hover:underline"
          >
            {action.label}
          </button>
        )}
        <button onClick={onClose} className="text-white/60 hover:text-white">
          <X size={16} />
        </button>
      </div>
    </div>
  );
}
