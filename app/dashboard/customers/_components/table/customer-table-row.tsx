"use client";

import type { CustomerWithStats } from "@/lib/definitions";
import {
  ShoppingBagIcon,
  PencilSquareIcon,
  TrashIcon,
} from "@heroicons/react/24/outline";
import { formatCurrency } from "@/lib/utils";

interface CustomerTableRowProps {
  customer: CustomerWithStats;
  onEdit: (customer: CustomerWithStats) => void;
  onDelete: (customer: CustomerWithStats) => void;
}

export function CustomerTableRow({
  customer,
  onEdit,
  onDelete,
}: CustomerTableRowProps) {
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
    <tr className="hover:bg-neutral-50/80 transition-colors group">
      {/* Name & Avatar Initials */}
      <td className="py-3.5 px-4 font-medium text-neutral-900">
        <div className="flex items-center gap-3">
          <div className="h-8 w-8 rounded-full bg-neutral-100 border border-neutral-200 flex items-center justify-center text-xs font-bold text-neutral-800 shrink-0">
            {initials}
          </div>
          <div>
            <div className="font-semibold text-neutral-900 text-xs sm:text-sm capitalize">
              {customer.name}
            </div>
            <div className="text-[10px] font-mono text-neutral-400">
              #{customer.id.slice(0, 8).toUpperCase()}
            </div>
          </div>
        </div>
      </td>

      {/* Phone */}
      <td className="py-3.5 px-4 text-neutral-600">
        <span className="font-mono text-xs">{customer.phone}</span>
      </td>

      {/* Address */}
      <td className="py-3.5 px-4 max-w-xs text-neutral-700">
        <span className="text-xs leading-relaxed line-clamp-2">
          {customer.address}
        </span>
      </td>

      {/* Order Count */}
      <td className="py-3.5 px-4 text-center">
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-xs font-medium bg-neutral-100 text-neutral-700 border border-neutral-200">
          <ShoppingBagIcon className="h-3 w-3 text-neutral-500" />
          {customer.total_orders}
        </span>
      </td>

      {/* Spend */}
      <td className="py-3.5 px-4 text-right font-semibold text-neutral-900">
        {formatCurrency(Number(customer.total_spent || 0))}
      </td>

      {/* Last Order Date */}
      <td className="py-3.5 px-4 text-right text-xs text-neutral-500">
        {lastOrder}
      </td>

      {/* Actions (Edit & Delete) */}
      <td className="py-3.5 px-4 text-right">
        <div className="flex items-center justify-end gap-1">
          <button
            type="button"
            onClick={() => onEdit(customer)}
            className="p-1.5 text-neutral-400 hover:text-neutral-900 hover:bg-neutral-100 rounded-md transition-colors cursor-pointer"
            title="Edit Customer"
            aria-label="Edit Customer"
          >
            <PencilSquareIcon className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => onDelete(customer)}
            className="p-1.5 text-neutral-400 hover:text-red-600 hover:bg-red-50 rounded-md transition-colors cursor-pointer"
            title="Delete Customer"
            aria-label="Delete Customer"
          >
            <TrashIcon className="h-4 w-4" />
          </button>
        </div>
      </td>
    </tr>
  );
}
