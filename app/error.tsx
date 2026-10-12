"use client";

import { useEffect } from "react";
import Image from "next/image";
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
            <Link
                href="/dashboard"
                className="flex items-center justify-center mb-5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 rounded"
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
                <span className="sr-only">RILL POS</span>
            </Link>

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
