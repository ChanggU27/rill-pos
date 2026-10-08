"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter
} from "@/components/ui/dialog";
import {
  HomeIcon,
  ClipboardDocumentListIcon,
  UserGroupIcon,
  ArchiveBoxIcon,
  ArrowRightEndOnRectangleIcon,
  Cog6ToothIcon
} from "@heroicons/react/24/outline";
import { logoutUser } from "@/lib/actions";
import { Droplets } from "lucide-react";


const navLinks = [
  { name: "POS Terminal", href: "/dashboard", icon: HomeIcon },
  {
    name: "Orders Ledger",
    href: "/dashboard/orders",
    icon: ClipboardDocumentListIcon
  },
  { name: "Customers", href: "/dashboard/customers", icon: UserGroupIcon },
  { name: "Inventory", href: "/dashboard/inventory", icon: ArchiveBoxIcon },
  { name: "Settings", href: "/dashboard/settings", icon: Cog6ToothIcon }
] as const;

function StationClock() {
  const [time, setTime] = useState<Date | null>(null);

  useEffect(() => {
    setTime(new Date());
    const timer = setInterval(() => {
      setTime(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  if (!time) {
    // Hidden during initial SSR render to prevent hydration mismatch
    return <div className="h-7 w-20 animate-pulse bg-neutral-100 rounded" />;
  }

  const dateStr = time.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });

  const timeStr = time.toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: true,
  });

  return (
    <div className="flex flex-col text-right font-mono tabular-nums leading-tight">
      <span className="text-[9px] font-medium text-neutral-500">{dateStr}</span>
      <span className="text-[11px] font-bold text-neutral-900 tracking-tight">
        {timeStr}
      </span>
    </div>
  );
}

export default function SideNav() {
  const pathname = usePathname();
  const router = useRouter();

  const [isSignOutModalOpen, setIsSignOutModalOpen] = useState(false);

  const handleSignOut = async () => {
    await logoutUser();
    router.push("/login");
  };

  return (
    <>
      {/* Desktop Sidebar */}
      <nav
        aria-label="Sidebar Navigation"
        className="hidden md:flex h-full flex-col justify-between bg-[#F9F8F8] border-r border-neutral-200 w-64 flex-none"
      >
        <div>
          {/* Brand Wordmark Header */}
          <div className="h-16 flex items-center justify-between px-3  border-b border-neutral-200 bg-white">
            <div className="flex items-center gap-2">
              <Droplets className="w-6 h-6 text-neutral-900" />
              <div className="flex flex-col">
                <div className="flex items-center gap-1.5">
                  <span className="font-extrabold text-base tracking-tight text-neutral-900 leading-none">
                    RILL
                  </span>
                  <span className="text-[9px] font-mono font-semibold uppercase tracking-wider text-neutral-600 bg-neutral-100 border border-neutral-200/80 px-1 py-0.5 rounded leading-none">
                    POS
                  </span>
                </div>
                <span className="text-[10px] font-medium text-sky-600 tracking-tight mt-0.5">
                  Station Terminal
                </span>
              </div>
            </div>

            {/* Live Clock beside RILL */}
            <StationClock />
          </div>


          <div className="px-3 py-4 space-y-1">
            {navLinks.map((link) => {
              const LinkIcon = link.icon;
              const isActive = pathname === link.href;

              return (
                <Link
                  key={link.name}
                  href={link.href}
                  className={cn(
                    "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-400",
                    isActive
                      ? "bg-gray-200 text-sky-500 font-semibold"
                      : "text-neutral-700 hover:bg-gray-200 hover:text-neutral-900"
                  )}
                >
                  <LinkIcon className="h-5 w-5 shrink-0" />
                  <span>{link.name}</span>
                </Link>
              );
            })}
          </div>
        </div>

        <div className="flex flex-col">
          {/* Sign Out */}
          <div className="p-3 border-t border-neutral-200 space-y-1">
            <button
              type="button"
              onClick={() => setIsSignOutModalOpen(true)}
              className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-medium text-rose-600 hover:bg-rose-100 hover:text-rose-700 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-400"
            >
              <ArrowRightEndOnRectangleIcon className="h-5 w-5 text-rose-500" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </nav>

      {/* Mobile Top Brand Header */}
      <header className="md:hidden sticky top-0 z-40 flex items-center justify-between px-3.5 py-2.5 bg-white/95 backdrop-blur-md border-b border-neutral-200">
        <div className="flex items-center gap-2">
          <Droplets className="w-5 h-5 text-neutral-900" />
          <span className="font-extrabold text-base tracking-tight text-neutral-900 leading-none">
            RILL
          </span>
          <span className="text-[9px] font-mono font-semibold uppercase tracking-wider text-neutral-600 bg-neutral-100 border border-neutral-200/80 px-1.5 py-0.5 rounded">
            POS
          </span>
        </div>
        {/* Live Clock */}
        <StationClock />
      </header>

      {/* Mobile Bottom Navigation Bar */}
      <nav
        aria-label="Mobile Navigation"
        className="fixed bottom-0 inset-x-0 z-50 flex h-14 items-center justify-around bg-white/95 backdrop-blur-md border-t border-neutral-200 md:hidden shadow-lg px-1"
      >
        {navLinks.map((link) => {
          const LinkIcon = link.icon;
          const isActive = pathname === link.href;

          return (
            <Link
              key={link.name}
              href={link.href}
              className={cn(
                "flex flex-col items-center justify-center flex-1 py-1 text-[10px] font-medium transition-colors",
                isActive
                  ? "text-sky-500 font-semibold"
                  : "text-neutral-500 hover:text-neutral-900"
              )}
            >
              <LinkIcon className="h-5 w-5" />
              <span className="mt-0.5 truncate max-w-[58px] text-center">
                {link.name === "POS Terminal"
                  ? "POS"
                  : link.name === "Orders Ledger"
                    ? "Orders"
                    : link.name}
              </span>
            </Link>
          );
        })}

        {/* Sign Out */}
        <button
          type="button"
          onClick={() => setIsSignOutModalOpen(true)}
          className="flex flex-col items-center justify-center flex-1 py-1 text-[10px] font-medium text-rose-600 hover:text-rose-700 transition-colors cursor-pointer"
        >
          <ArrowRightEndOnRectangleIcon className="h-5 w-5 text-rose-500" />
          <span className="mt-0.5">Sign out</span>
        </button>
      </nav>

      {/* Sign Out Confirmation Modal */}
      <Dialog open={isSignOutModalOpen} onOpenChange={setIsSignOutModalOpen}>
        <DialogContent className="sm:max-w-md w-[90vw] rounded-xl p-8">
          <DialogHeader className="gap-1.5">
            <DialogTitle className="text-xl font-semibold text-center text-neutral-900 tracking-tight">
              Are you sure you want to logout?
            </DialogTitle>
            <DialogDescription className="text-sm text-center text-neutral-500 pb-3 border-b">
              You&apos;re about to end your current session, you&apos;ll have to
              login to access Rill again.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="flex flex-col-reverse sm:flex-row gap-2">
            <button
              type="button"
              onClick={() => setIsSignOutModalOpen(false)}
              className="flex-1 px-2 py-2 text-sm font-medium text-neutral-700 bg-white border border-neutral-300 rounded-lg hover:bg-neutral-50 transition-colors focus:outline-none focus:ring-2 focus:ring-neutral-200 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSignOut}
              className="flex-1 px-2 py-2 text-sm font-medium text-white bg-neutral-900 rounded-lg hover:bg-neutral-700 transition-colors focus:outline-none focus:ring-2 shadow-sm cursor-pointer"
            >
              Confirm
            </button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
