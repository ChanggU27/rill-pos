import Image from "next/image";
import Link from "next/link";

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-neutral-50 px-6 text-center antialiased">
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
