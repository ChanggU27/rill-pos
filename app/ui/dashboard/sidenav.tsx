"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import clsx from "clsx";
import {
  HomeIcon,
  ClipboardDocumentListIcon,
  UserGroupIcon,
  LockClosedIcon,
  ArrowRightEndOnRectangleIcon,
} from "@heroicons/react/24/outline";

const navLinks = [
  { name: "POS Terminal", href: "/dashboard", icon: HomeIcon },
  {
    name: "Orders Ledger",
    href: "/dashboard/orders",
    icon: ClipboardDocumentListIcon,
  },
  { name: "Customers", href: "/dashboard/customers", icon: UserGroupIcon },
] as const;

export default function SideNav() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Sidebar Navigation"
      className="flex h-full flex-col justify-between bg-white border-r border-slate-200 md:w-64"
    >
      <div>
        {/* banner */}
        <Image
          src="/gradient-banner.svg"
          alt="RILL Banner"
          width={800}
          height={350}
          priority
          className="w-full h-auto block"
          draggable="false"
        />

        <div className="px-3 py-4 space-y-1">
          {navLinks.map((link) => {
            const LinkIcon = link.icon;
            const isActive = pathname === link.href;

            return (
              <Link
                key={link.name}
                href={link.href}
                className={clsx(
                  "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                  {
                    "bg-blue-50 text-blue-700 font-semibold": isActive,
                    "text-slate-600 hover:bg-slate-100 hover:text-slate-900":
                      !isActive,
                  },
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
        {/* Bottom Actions: Lock & Sign Out */}
        <div className="p-3 border-t border-slate-200 space-y-1">
          <button
            type="button"
            className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-medium text-[rgb(38,38,38)] hover:bg-slate-100 transition-colors"
          >
            <LockClosedIcon className="h-4 w-4" />
            <span>Lock Register</span>
          </button>

          <button
            type="button"
            className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-medium text-rose-600 hover:bg-rose-50 hover:text-rose-700 transition-colors"
          >
            <ArrowRightEndOnRectangleIcon className="h-4 w-4 text-rose-500" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>
    </nav>
  );
}
