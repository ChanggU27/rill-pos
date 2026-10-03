"use client";

import type { CustomerWithStats } from "@/lib/definitions";
import {
  ShoppingBagIcon,
  PencilSquareIcon,
  TrashIcon,
  PhoneIcon,
  MapPinIcon,
} from "@heroicons/react/24/outline";
import { formatCurrency } from "@/lib/utils";

interface CustomerCardProps {
  customer: CustomerWithStats;
  onEdit: (customer: CustomerWithStats) => void;
  onDelete: (customer: CustomerWithStats) => void;
}

export function CustomerCard({
  customer,
  onEdit,
  onDelete,
}: CustomerCardProps) {
  const lastOrder = customer.last_order_date
    ? new Date(customer.last_order_date).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      })
    : "No orders yet";

  const initials = customer.name
    .split(" ")
    .map((n) => n[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <div className="p-4 space-y-2.5 bg-white">
      {/* Top Row: Customer Info & Action Buttons */}
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div className="h-9 w-9 rounded-full bg-neutral-100 border border-neutral-200 flex items-center justify-center text-xs font-bold text-neutral-800 shrink-0">
            {initials}
          </div>
          <div>
            <div className="font-semibold text-neutral-900 text-sm capitalize">
              {customer.name}
            </div>
            <div className="text-[10px] font-mono text-neutral-400">
              #{customer.id.slice(0, 8).toUpperCase()}
            </div>
          </div>
        </div>

        {/* Edit & Delete Action Buttons */}
        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={() => onEdit(customer)}
            className="p-1.5 text-neutral-500 hover:text-neutral-900 hover:bg-neutral-100 rounded-md transition-colors cursor-pointer"
            title="Edit Customer"
            aria-label="Edit Customer"
          >
            <PencilSquareIcon className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => onDelete(customer)}
            className="p-1.5 text-neutral-500 hover:text-red-600 hover:bg-red-50 rounded-md transition-colors cursor-pointer"
            title="Delete Customer"
            aria-label="Delete Customer"
          >
            <TrashIcon className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Contact & Address */}
      <div className="space-y-1.5 text-xs">
        <div className="flex items-center gap-1.5 text-neutral-600">
          <PhoneIcon className="h-3.5 w-3.5 text-neutral-400 shrink-0" />
          <a
            href={`tel:${customer.phone}`}
            className="font-mono text-neutral-800 font-medium hover:underline"
          >
            {customer.phone}
          </a>
        </div>
        <div className="flex items-start gap-1.5 text-neutral-700">
          <MapPinIcon className="h-3.5 w-3.5 text-neutral-400 shrink-0 mt-0.5" />
          <span className="leading-snug text-xs">{customer.address}</span>
        </div>
      </div>

      {/* Bottom Stats Banner */}
      <div className="flex items-center justify-between pt-2 border-t border-neutral-100 text-xs">
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-medium bg-neutral-100 text-neutral-700 border border-neutral-200">
            <ShoppingBagIcon className="h-3 w-3 text-neutral-500" />
            {customer.total_orders}{" "}
            {customer.total_orders === 1 ? "order" : "orders"}
          </span>
          <span className="font-bold text-neutral-900">
            {formatCurrency(Number(customer.total_spent || 0))}
          </span>
        </div>
        <span className="text-[11px] text-neutral-400">{lastOrder}</span>
      </div>
    </div>
  );
}
