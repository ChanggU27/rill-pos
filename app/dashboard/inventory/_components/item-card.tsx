"use client";

import type { InventoryItem } from "@/lib/definitions";
import { AdjustmentsHorizontalIcon } from "@heroicons/react/24/outline";
import { ScrollText } from "lucide-react";

interface InventoryItemCardProps {
  item: InventoryItem;
  onAdjust: (item: InventoryItem) => void;
  onViewLog?: (item: InventoryItem) => void;
}

// Maps product IDs to their signature theme color dots
function getItemColor(id: string): string {
  switch (id) {
    case "round_5gal":
      return "#414770"; // Twilight Indigo
    case "slim_5gal":
      return "#5B85AA"; // Dusty Denim
    case "bottled_500ml":
      return "#F5E2C8"; // Champaign Mist
    case "bottled_1l":
      return "#D88373"; // Sweet Salmon
    default:
      return "#059669";
  }
}

function formatCategoryLabel(category: string): string {
  if (category === "container") return "5-Gal Container";
  if (category === "bottled_water") return "Retail Bottled Water";
  return category;
}

function formatLastUpdated(dateVal?: string | Date): string {
  if (!dateVal) return "Recently";
  try {
    const d = new Date(dateVal);
    if (isNaN(d.getTime())) return "Recently";
    return d.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      hour: "numeric",
      minute: "2-digit"
    });
  } catch {
    return "Recently";
  }
}

export function InventoryItemCard({
  item,
  onAdjust,
  onViewLog
}: InventoryItemCardProps) {
  const stock = item.stock;
  const threshold = item.low_stock_threshold;
  const unitPrice = Number(item.unit_price) || 0;
  const assetValue = stock * unitPrice;

  const isOutOfStock = stock <= 0;
  const isLowStock = !isOutOfStock && stock <= threshold;

  // Visual meter progress against a reasonable 2.5x buffer ceiling
  const ceiling = Math.max(threshold * 2.5, stock, 20);
  const fillPercent = Math.min(
    100,
    Math.max(0, Math.round((stock / ceiling) * 100))
  );

  const itemColor = getItemColor(item.id);

  return (
    <div className="rounded-lg border border-neutral-200 bg-white shadow-xs overflow-hidden flex flex-col justify-between hover:border-neutral-300 transition-colors">
      <div className="p-4 border-b border-neutral-100 flex items-start justify-between gap-3">
        <div className="flex items-start gap-2.5 min-w-0">
          <span
            className="w-3 h-3 rounded-full shrink-0 mt-1"
            style={{ backgroundColor: itemColor }}
            aria-hidden="true"
          />
          <div className="min-w-0">
            <h3 className="text-sm font-semibold text-neutral-900 truncate">
              {item.name}
            </h3>
            <p className="text-xs text-neutral-500 mt-0.5">
              {formatCategoryLabel(item.category)}
            </p>
          </div>
        </div>

        <div>
          {isOutOfStock ? (
            <span className="inline-flex items-center px-2 py-0.5 rounded-sm text-[11px] font-semibold bg-rose-50 text-rose-700 ring-1 ring-rose-600/20">
              Out of Stock
            </span>
          ) : isLowStock ? (
            <span className="inline-flex items-center px-2 py-0.5 rounded-sm text-[11px] font-semibold bg-amber-50 text-amber-700 ring-1 ring-amber-600/20">
              Low Stock
            </span>
          ) : (
            <span className="inline-flex items-center px-2 py-0.5 rounded-sm text-[11px] font-semibold bg-emerald-50 text-emerald-700 ring-1 ring-emerald-600/20">
              In Stock
            </span>
          )}
        </div>
      </div>

      <div className="p-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="flex flex-col justify-between">
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-wider text-neutral-500">
              Current On-Hand
            </span>
            <div className="mt-1 flex items-baseline gap-1.5">
              <span className="text-3xl font-bold tracking-tight text-neutral-900 tabular-nums">
                {stock.toLocaleString()}
              </span>
              <span className="text-xs font-medium text-neutral-500">
                {item.unit}
              </span>
            </div>
          </div>

          <div className="mt-3">
            <div className="w-full bg-neutral-100 h-2 rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-300 ${
                  isOutOfStock
                    ? "bg-rose-500"
                    : isLowStock
                      ? "bg-amber-500"
                      : "bg-emerald-600"
                }`}
                style={{ width: `${fillPercent}%` }}
              />
            </div>
            <p
              className={`text-[11px] mt-1.5 font-medium ${
                isOutOfStock || isLowStock
                  ? "text-rose-600 font-semibold"
                  : "text-neutral-500"
              }`}
            >
              {isOutOfStock
                ? "Restock required"
                : isLowStock
                  ? `Below minimum threshold (Min: ${threshold} ${item.unit})`
                  : `${stock - threshold} ${item.unit} above min threshold`}
            </p>
          </div>
        </div>

        <div className="bg-neutral-50/70 rounded-md p-3 border border-neutral-100 flex flex-col justify-center space-y-2 text-xs">
          <div className="flex items-center justify-between">
            <span className="text-neutral-500">Retail Price</span>
            <span className="font-semibold text-neutral-800 tabular-nums">
              ₱{unitPrice.toFixed(2)}
            </span>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-neutral-500">Asset Value</span>
            <span className="font-semibold text-neutral-900 tabular-nums">
              ₱
              {assetValue.toLocaleString(undefined, {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2
              })}
            </span>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-neutral-500">Min Threshold</span>
            <span className="font-medium text-neutral-700 tabular-nums">
              {threshold} {item.unit}
            </span>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-neutral-500">Unit Type</span>
            <span className="font-medium text-neutral-700 capitalize">
              {item.unit}
            </span>
          </div>
        </div>
      </div>

      <div className="px-4 py-3 bg-neutral-50 border-t border-neutral-100 flex items-center justify-between">
        <span className="text-[11px] text-neutral-500">
          Updated {formatLastUpdated(item.updated_at)}
        </span>
        <div className="flex items-center gap-2">
          {onViewLog && (
            <button
              type="button"
              onClick={() => onViewLog(item)}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-neutral-600 bg-white border border-neutral-200 rounded-md hover:bg-neutral-100 hover:text-neutral-900 transition-colors shadow-2xs cursor-pointer"
              title="View audit history for this item"
            >
              <ScrollText className="w-3.5 h-3.5 text-neutral-500" />
              History
            </button>
          )}
          <button
            type="button"
            onClick={() => onAdjust(item)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-neutral-700 bg-white border border-neutral-300 rounded-md hover:bg-neutral-50 hover:text-neutral-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20 transition-colors shadow-2xs cursor-pointer"
          >
            <AdjustmentsHorizontalIcon className="w-4 h-4 text-neutral-500" />
            Adjust Stock
          </button>
        </div>
      </div>
    </div>
  );
}
