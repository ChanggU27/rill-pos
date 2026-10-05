"use client";

import { useEffect } from "react";
import {
  CheckCircleIcon,
  ExclamationCircleIcon,
  XMarkIcon
} from "@heroicons/react/24/outline";

export interface FloatingToastProps {
  message?: string | null;
  type?: "success" | "error";
  title?: string;
  onDismiss: () => void;
  duration?: number; // Auto-dismiss time in ms (default: 4000, 0 to disable)
}

export function FloatingToast({
  message,
  type = "success",
  title,
  onDismiss,
  duration = 4000
}: FloatingToastProps) {
  // Built-in auto-dismiss timer
  useEffect(() => {
    if (!message || duration <= 0) return;
    const timer = setTimeout(() => {
      onDismiss();
    }, duration);
    return () => clearTimeout(timer);
  }, [message, duration, onDismiss]);

  if (!message) return null;

  const isSuccess = type === "success";
  const defaultTitle = isSuccess
    ? "Action Completed Successfully"
    : "Action Failed";
  const displayTitle = title || defaultTitle;

  return (
    <div
      className={`fixed top-6 left-1/2 -translate-x-1/2 z-50 flex items-center justify-between gap-3 rounded-xl px-5 py-3 shadow-xl transition-all animate-in fade-in slide-in-from-top-4 duration-300 max-w-md w-[90vw] sm:w-auto min-w-[320px] border ${
        isSuccess
          ? "bg-emerald-50 border-emerald-300 text-emerald-950 shadow-emerald-950/10"
          : "bg-rose-50 border-rose-300 text-rose-950 shadow-rose-950/10"
      }`}
    >
      <div className="flex items-center gap-3">
        <div
          className={`flex h-8 w-8 items-center justify-center rounded-full border shrink-0 ${
            isSuccess
              ? "bg-emerald-100 border-emerald-200 text-emerald-700"
              : "bg-rose-100 border-rose-200 text-rose-700"
          }`}
        >
          {isSuccess ? (
            <CheckCircleIcon className="h-5 w-5" />
          ) : (
            <ExclamationCircleIcon className="h-5 w-5" />
          )}
        </div>
        <div>
          <p
            className={`text-xs font-bold ${
              isSuccess ? "text-emerald-950" : "text-rose-950"
            }`}
          >
            {displayTitle}
          </p>
          <p
            className={`text-xs mt-0.5 ${
              isSuccess ? "text-emerald-800" : "text-rose-800"
            }`}
          >
            {message}
          </p>
        </div>
      </div>
      <button
        type="button"
        onClick={onDismiss}
        className={`p-1.5 rounded-lg transition-colors cursor-pointer ml-2 ${
          isSuccess
            ? "text-emerald-700 hover:text-emerald-950 hover:bg-emerald-100/60"
            : "text-rose-700 hover:text-rose-950 hover:bg-rose-100/60"
        }`}
        aria-label="Dismiss notification"
      >
        <XMarkIcon className="h-4 w-4" />
      </button>
    </div>
  );
}

export default FloatingToast;
