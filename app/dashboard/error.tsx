"use client";

import { useEffect } from "react";
import Image from "next/image";
import Link from "next/link";

interface ErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function DashboardError({ error, reset }: ErrorProps) {
  useEffect(() => {
    // Log the error to an error reporting service or console
    console.error("Dashboard route error:", error);
  }, [error]);

  return (
    <div className="min-h-[480px] h-full flex flex-col items-center justify-center px-6 text-center antialiased">
      <Link
        href="/dashboard"
        className="flex items-center justify-center"
        aria-label="Rill Dashboard"
      >
        <Image
          src="/rill-llogo.png"
          alt="Rill Logo"
          width={160}
          height={52}
          className="w-36 h-auto object-contain"
          priority
        />

      </Link>

      <span className="text-xs font-bold uppercase tracking-wider text-red-600">
        Error Encountered
      </span>
      <h1 className="mt-2 text-3xl font-bold tracking-tight text-neutral-900 sm:text-4xl">
        Something Went Wrong
      </h1>
      <p className="mt-3 max-w-md text-sm text-neutral-600 leading-relaxed">
        {error.message ||
          "Failed to load dashboard data. An unexpected error occurred."}
      </p>

      {error.digest && (
        <p className="mt-2 text-xs font-mono text-neutral-400">
          Digest: {error.digest}
        </p>
      )}

      <div className="mt-4 flex items-center gap-3">
        <button
          onClick={() => reset()}
          className="rounded-lg bg-neutral-900 px-5 py-2.5 text-xs font-semibold text-white shadow-sm hover:bg-neutral-600 transition-colors"
        >
          Try Again
        </button>
        <Link
          href="/dashboard"
          className="rounded-lg border border-neutral-300 bg-white px-5 py-2.5 text-xs font-semibold text-neutral-700 hover:bg-neutral-50 transition-colors"
        >
          Back to Dashboard
        </Link>
      </div>
    </div>
  );
}
