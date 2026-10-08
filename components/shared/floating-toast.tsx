"use client";

import { useEffect, useRef } from "react";
import {
  CheckIcon,
  ExclamationCircleIcon,
  XMarkIcon
} from "@heroicons/react/24/outline";

export interface FloatingToastProps {
  message?: string | null;
  type?: "success" | "error";
  title?: string;
  onDismiss: () => void;
  duration?: number; // Auto-dismiss time in ms (default: 3000, 0 to disable)
}

export function FloatingToast({
  message,
  type = "success",
  title,
  onDismiss,
  duration = 2000
}: FloatingToastProps) {
  const onDismissRef = useRef(onDismiss);

  useEffect(() => {
    onDismissRef.current = onDismiss;
  }, [onDismiss]);

  // Exact auto-dismiss timer: does not reset when parent re-renders
  useEffect(() => {
    if (!message || duration <= 0) return;
    const timer = setTimeout(() => {
      onDismissRef.current();
    }, duration);
    return () => clearTimeout(timer);
  }, [message, duration]);

  if (!message) return null;

  const isSuccess = type === "success";

  return (
    <div
      key={message}
      role="status"
      aria-live="polite"
      className="fixed top-14 sm:top-6 left-1/2 -translate-x-1/2 z-[100] rounded-xl bg-white border border-neutral-200/90 shadow-xl shadow-neutral-950/10 animate-in fade-in slide-in-from-top-3 duration-200 w-[calc(100vw-1.5rem)] sm:w-auto sm:min-w-[340px] max-w-md overflow-hidden"
    >
      {/* Left Accent Status Strip */}
      <div
        className={`absolute left-0 top-0 bottom-0 w-1 ${isSuccess ? "bg-emerald-600" : "bg-rose-500"
          }`}
      />

      {/* Main Toast Body */}
      <div className="flex items-start justify-between gap-3 pl-4 pr-3 pt-3 pb-3">
        <div className="flex items-start gap-2.5 min-w-0 flex-1">
          <div
            className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md ${isSuccess
              ? "bg-emerald-50 text-emerald-600"
              : "bg-rose-50 text-rose-600"
              }`}
          >
            {isSuccess ? (
              <CheckIcon className="h-3.5 w-3.5 stroke-[2.5]" />
            ) : (
              <ExclamationCircleIcon className="h-3.5 w-3.5 stroke-[2]" />
            )}
          </div>
          <div className="min-w-0 space-y-0.5">
            <p className="text-xs font-semibold text-neutral-900 leading-tight">
              {title || (isSuccess ? "Success" : "Error")}
            </p>
            <p className="text-xs text-neutral-600 font-normal leading-relaxed break-words">
              {message}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onDismiss}
          className="text-neutral-400 hover:text-neutral-700 hover:bg-neutral-100 p-1 rounded-md transition-colors cursor-pointer shrink-0 ml-1.5"
          aria-label="Dismiss notification"
        >
          <XMarkIcon className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Timing Progress Bar (Left to Right, exact completion synchronization) */}
      {duration > 0 && (
        <div className="h-[2.5px] w-full bg-neutral-100 overflow-hidden">
          <div
            onAnimationEnd={() => onDismissRef.current()}
            className={`h-full ${isSuccess ? "bg-emerald-600" : "bg-rose-500"
              }`}
            style={{
              width: "0%",
              animation: `toastProgressBar ${duration}ms linear forwards`
            }}
          />
        </div>
      )}
    </div>
  );
}

export default FloatingToast;
