"use client";

import { useEffect } from "react";
import { Droplets } from "lucide-react";
import Link from "next/link";

interface ErrorProps {
    error: Error & { digest?: string };
    reset: () => void;
}

export default function RootError({ error, reset }: ErrorProps) {
    useEffect(() => {
        console.error("Root application error:", error);
    }, [error]);

    return (
        <div className="min-h-screen w-full flex flex-col items-center justify-center bg-neutral-50 px-6 text-center antialiased">
            {/* Brand Header */}
            <div className="flex items-center gap-2 mb-4">
                <Droplets className="w-7 h-7 text-neutral-900" />
                <span className="font-extrabold text-lg tracking-tight text-neutral-900 leading-none">
                    RILL
                </span>
                <span className="text-[10px] font-mono font-semibold uppercase tracking-wider text-neutral-600 bg-neutral-100 border border-neutral-200/80 px-1.5 py-0.5 rounded">
                    POS
                </span>
            </div>

            <span className="text-xs font-bold uppercase tracking-wider text-rose-600">
                Application Error
            </span>
            <h1 className="mt-2 text-3xl font-bold tracking-tight text-neutral-900 sm:text-4xl">
                Something Went Wrong
            </h1>
            <p className="mt-3 max-w-md text-sm text-neutral-600 leading-relaxed">
                An unexpected error occurred while loading this page. Please try again or return to the dashboard.
            </p>


            {error.digest && (
                <p className="mt-2 text-xs font-mono text-neutral-400">
                    Error Reference: {error.digest}
                </p>
            )}

            <div className="mt-6 flex items-center gap-3">
                <button
                    onClick={() => reset()}
                    className="rounded-lg bg-neutral-900 px-5 py-2.5 text-xs font-semibold text-white shadow-xs hover:bg-neutral-800 transition-colors cursor-pointer"
                >
                    Try Again
                </button>
                <Link
                    href="/login"
                    className="rounded-lg border border-neutral-300 bg-white px-5 py-2.5 text-xs font-semibold text-neutral-700 hover:bg-neutral-50 transition-colors"
                >
                    Back to Login
                </Link>
            </div>
        </div>
    );
}
