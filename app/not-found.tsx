import { Droplets } from "lucide-react";
import Link from "next/link";

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-neutral-50 px-6 text-center antialiased">
      <div className="flex items-center gap-2 mb-4">
        <Droplets className="w-7 h-7" />
        <span className="font-extrabold text-lg tracking-tight text-neutral-900 leading-none">
          RILL
        </span>
        <span className="text-[10px] font-mono font-semibold uppercase tracking-wider text-neutral-600 bg-neutral-100 border border-neutral-200/80 px-1.5 py-0.5 rounded">
          POS
        </span>
      </div>

      <span className="text-xs text-red-600 font-bold uppercase tracking-wider">
        404 Error
      </span>
      <h1 className="mt-2 text-3xl font-bold tracking-tight text-neutral-900 sm:text-4xl">
        Page Not Found
      </h1>
      <p className="mt-3 max-w-md text-sm text-neutral-600 leading-relaxed">
        The page or resource you are looking for doesn&apos;t exist, has been
        removed, or is temporarily unavailable.
      </p>

      <div className="mt-4 flex items-center gap-3">
        <Link
          href="/dashboard"
          className="rounded-lg bg-neutral-900 px-5 py-2.5 text-xs font-semibold text-white shadow-sm hover:bg-neutral-600 transition-colors"
        >
          Back to Dashboard
        </Link>
        <Link
          href="/dashboard/orders"
          className="rounded-lg border border-neutral-300 bg-white px-5 py-2.5 text-xs font-semibold text-neutral-700 hover:bg-neutral-50 transition-colors"
        >
          View Orders
        </Link>
      </div>
    </div>
  );
}
