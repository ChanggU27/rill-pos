"use client";

import { useState, useTransition } from "react";
import { updateStationPrices } from "@/lib/actions";
import { FloatingToast } from "@/components/shared/floating-toast";
import { ArrowPathIcon, CheckIcon } from "@heroicons/react/24/outline";
import { PRICING, type StationPricing } from "@/lib/definitions";
import { PricingPinModal } from "./pricing-pin-modal";

interface PricingItem {
  id: string;
  name: string;
  description: string;
  category: "Refill" | "Container" | "Bottled Water";
  unit: string;
  currentPrice: number;
}

const DEFAULT_ITEMS: PricingItem[] = [
  {
    id: "refill_delivery",
    name: "5-Gallon Delivery Refill",
    description: "Refill rate for dispatched delivery orders",
    category: "Refill",
    unit: "per refill",
    currentPrice: PRICING.refillDelivery
  },
  {
    id: "refill_walk_in",
    name: "5-Gallon Walk-in Refill",
    description: "Refill rate for counter walk-in customers",
    category: "Refill",
    unit: "per refill",
    currentPrice: PRICING.refillWalkIn
  },
  {
    id: "round_container",
    name: "Round 5-Gallon Container",
    description: "New empty round container",
    category: "Container",
    unit: "per container",
    currentPrice: PRICING.containers.round
  },
  {
    id: "slim_container",
    name: "Slim 5-Gallon Container",
    description: "New empty slim container",
    category: "Container",
    unit: "per container",
    currentPrice: PRICING.containers.slim
  },
  {
    id: "bottled_500ml",
    name: "Bottled Water (500ml)",
    description: "Grab-and-go purified mineral water",
    category: "Bottled Water",
    unit: "per bottle",
    currentPrice: PRICING.bottledWater.size500ml
  },
  {
    id: "bottled_1l",
    name: "Bottled Water (1 Liter)",
    description: "Grab-and-go 1-liter mineral water",
    category: "Bottled Water",
    unit: "per bottle",
    currentPrice: PRICING.bottledWater.size1L
  }
];

interface PricingTableProps {
  initialPricing?: StationPricing;
}

export default function PricingTable({ initialPricing }: PricingTableProps) {
  const [isPending, startTransition] = useTransition();

  const [items, setItems] = useState<PricingItem[]>(() => [
    {
      id: "refill_delivery",
      name: "5-Gallon Delivery Refill",
      description: "Refill rate for dispatched delivery orders",
      category: "Refill",
      unit: "per refill",
      currentPrice: initialPricing?.refill_delivery ?? PRICING.refillDelivery
    },
    {
      id: "refill_walk_in",
      name: "5-Gallon Walk-in Refill",
      description: "Refill rate for counter walk-in customers",
      category: "Refill",
      unit: "per refill",
      currentPrice: initialPricing?.refill_walk_in ?? PRICING.refillWalkIn
    },
    {
      id: "round_container",
      name: "Round 5-Gallon Container",
      description: "New empty round container",
      category: "Container",
      unit: "per container",
      currentPrice: initialPricing?.round_container ?? PRICING.containers.round
    },
    {
      id: "slim_container",
      name: "Slim 5-Gallon Container",
      description: "New empty slim container",
      category: "Container",
      unit: "per container",
      currentPrice: initialPricing?.slim_container ?? PRICING.containers.slim
    },
    {
      id: "bottled_500ml",
      name: "Bottled Water (500ml)",
      description: "Grab-and-go 500ml mineral water",
      category: "Bottled Water",
      unit: "per bottle",
      currentPrice: initialPricing?.bottled_500ml ?? PRICING.bottledWater.size500ml
    },
    {
      id: "bottled_1l",
      name: "Bottled Water (1 Liter)",
      description: "Grab-and-go 1-liter mineral water",
      category: "Bottled Water",
      unit: "per bottle",
      currentPrice: initialPricing?.bottled_1l ?? PRICING.bottledWater.size1L
    }
  ]);

  const [prices, setPrices] = useState<Record<string, number | "">>(() => ({
    refill_delivery: initialPricing?.refill_delivery ?? PRICING.refillDelivery,
    refill_walk_in: initialPricing?.refill_walk_in ?? PRICING.refillWalkIn,
    round_container: initialPricing?.round_container ?? PRICING.containers.round,
    slim_container: initialPricing?.slim_container ?? PRICING.containers.slim,
    bottled_500ml: initialPricing?.bottled_500ml ?? PRICING.bottledWater.size500ml,
    bottled_1l: initialPricing?.bottled_1l ?? PRICING.bottledWater.size1L
  }));


  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const hasChanges = items.some(
    (item) => prices[item.id] !== "" && prices[item.id] !== item.currentPrice
  );

  const handlePriceChange = (id: string, val: string) => {
    setPrices((prev) => ({
      ...prev,
      [id]: val === "" ? "" : Math.max(0, Number(val))
    }));
  };

  const handleResetItem = (id: string) => {
    const item = items.find((i) => i.id === id);
    if (item) {
      setPrices((prev) => ({ ...prev, [id]: item.currentPrice }));
    }
  };

  const handleDiscardAll = () => {
    setPrices(
      items.reduce(
        (acc, item) => ({ ...acc, [item.id]: item.currentPrice }),
        {}
      )
    );
  };

  const [isPinModalOpen, setIsPinModalOpen] = useState(false);

  const changedItems = items.filter(
    (item) => prices[item.id] !== "" && prices[item.id] !== item.currentPrice
  );

  const handleOpenPinModal = () => {
    if (!hasChanges) return;
    setIsPinModalOpen(true);
  };

  const handleConfirmPricesWithPin = async (pin: string) => {
    const payloadPrices: Record<string, number> = {};
    for (const item of items) {
      const val = prices[item.id];
      payloadPrices[item.id] =
        val !== "" && typeof val === "number" ? val : item.currentPrice;
    }

    const res = await updateStationPrices({
      pin,
      prices: payloadPrices as Record<
        | "refill_delivery"
        | "refill_walk_in"
        | "round_container"
        | "slim_container"
        | "bottled_500ml"
        | "bottled_1l",
        number
      >,
    });

    if (res.success) {
      setItems((prev) =>
        prev.map((item) => ({
          ...item,
          currentPrice: payloadPrices[item.id] ?? item.currentPrice,
        }))
      );
      setToastMessage("Station pricing rates updated successfully.");
    }

    return res;
  };

  const getItemDotColor = (id: string) => {
    switch (id) {
      case "refill":
        return "#2B53CE";
      case "round_container":
        return "#414770";
      case "slim_container":
        return "#5B85AA";
      case "bottled_500ml":
        return "#F5E2C8";
      case "bottled_1l":
        return "#D88373";
      default:
        return "#737373";
    }
  };

  return (
    <div className="space-y-4">
      {/* Toast Notification */}
      <FloatingToast
        type="success"
        message={toastMessage}
        onDismiss={() => setToastMessage(null)}
      />

      {/* Header matching Customers Table */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between border-b pb-3">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-neutral-900 uppercase">
            Station Pricing
          </h1>
        </div>
      </div>

      {/* Main Table Card */}
      <div className="rounded-lg border border-neutral-300 bg-white overflow-hidden shadow-xs">
        {/* Mobile View */}
        <div className="md:hidden divide-y divide-neutral-200">
          {items.map((item) => {
            const isChanged =
              prices[item.id] !== "" && prices[item.id] !== item.currentPrice;

            return (
              <div key={item.id} className="p-4 space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-start gap-2.5">
                    <span
                      className="w-2 h-2 rounded-full shrink-0 mt-1.5"
                      style={{ backgroundColor: getItemDotColor(item.id) }}
                    />
                    <div>
                      <h3 className="text-sm font-semibold text-neutral-900">
                        {item.name}
                      </h3>
                      <p className="text-xs text-neutral-500 mt-0.5">
                        {item.description}
                      </p>
                    </div>
                  </div>
                  <div className="shrink-0 text-xs text-neutral-600">
                    <span>{item.category}</span>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-1">
                  <div className="text-xs text-neutral-500">
                    Current:{" "}
                    <span className="font-mono font-semibold text-neutral-900">
                      ₱{item.currentPrice.toFixed(2)}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <span className="font-mono text-xs text-neutral-400 font-bold">
                      ₱
                    </span>
                    <input
                      type="number"
                      step="0.5"
                      min="0"
                      value={prices[item.id]}
                      onChange={(e) =>
                        handlePriceChange(item.id, e.target.value)
                      }
                      className="w-24 px-2 py-1 text-sm font-mono font-semibold bg-white border border-neutral-300 rounded-md focus:outline-none focus:ring-1 focus:ring-neutral-900 no-spinner [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                    />
                    {isChanged && (
                      <button
                        onClick={() => handleResetItem(item.id)}
                        className="p-1 text-neutral-400 hover:text-neutral-700"
                        title="Reset"
                      >
                        <ArrowPathIcon className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Desktop View */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50/75 text-[11px] font-semibold uppercase tracking-wider text-neutral-600">
                <th className="py-3 px-4">Item / Service</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4 text-right">Current Price</th>
                <th className="py-3 px-4 text-right">New Price</th>
                <th className="py-3 px-4 text-center">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100 text-sm">
              {items.map((item) => {
                const isChanged =
                  prices[item.id] !== "" &&
                  prices[item.id] !== item.currentPrice;

                return (
                  <tr
                    key={item.id}
                    className="hover:bg-neutral-50/50 transition-colors"
                  >
                    <td className="py-3 px-4">
                      <div className="flex items-start gap-2.5">
                        <span
                          className="w-2 h-2 rounded-full shrink-0 mt-1.5"
                          style={{
                            backgroundColor: getItemDotColor(item.id)
                          }}
                        />
                        <div>
                          <div className="font-semibold text-neutral-900">
                            {item.name}
                          </div>
                          <div className="text-xs text-neutral-500 mt-0.5">
                            {item.description}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-xs text-neutral-600">
                      {item.category}
                    </td>
                    <td className="py-3 px-4 text-right font-mono font-medium text-neutral-600">
                      ₱{item.currentPrice.toFixed(2)}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <span className="font-mono text-xs font-semibold text-neutral-400">
                          ₱
                        </span>
                        <input
                          type="number"
                          step="0.5"
                          min="0"
                          value={prices[item.id]}
                          onChange={(e) =>
                            handlePriceChange(item.id, e.target.value)
                          }
                          className="w-28 px-2.5 py-1.5 text-sm font-mono font-semibold text-right bg-white border border-neutral-300 rounded-md focus:outline-none focus:ring-1 focus:ring-neutral-900 shadow-2xs no-spinner [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                        />
                      </div>
                    </td>
                    <td className="py-3 px-4 text-center">
                      {isChanged ? (
                        <button
                          onClick={() => handleResetItem(item.id)}
                          className="inline-flex items-center gap-1 text-xs text-neutral-500 hover:text-neutral-800 cursor-pointer"
                        >
                          <ArrowPathIcon className="w-3.5 h-3.5" />
                          <span>Reset</span>
                        </button>
                      ) : (
                        <span className="text-xs text-neutral-400">—</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Footer Action Bar */}
        <div className="px-4 py-3 bg-neutral-50/50 border-t border-neutral-200 flex items-center justify-between">
          <button
            onClick={handleDiscardAll}
            disabled={!hasChanges}
            className="text-xs font-medium text-neutral-500 hover:text-neutral-800 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors"
          >
            Discard All Changes
          </button>

          <button
            onClick={handleOpenPinModal}
            disabled={!hasChanges || isPending}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-neutral-900 hover:bg-neutral-800 disabled:bg-neutral-300 text-white text-xs font-semibold rounded-md shadow-xs transition-colors cursor-pointer disabled:cursor-not-allowed"
          >
            <CheckIcon className="w-4 h-4" />
            <span>Save Prices</span>
          </button>
        </div>
      </div>

      <PricingPinModal
        isOpen={isPinModalOpen}
        onClose={() => setIsPinModalOpen(false)}
        onConfirm={handleConfirmPricesWithPin}
        changedItems={changedItems.map((item) => ({
          name: item.name,
          oldPrice: item.currentPrice,
          newPrice: typeof prices[item.id] === "number" ? (prices[item.id] as number) : item.currentPrice,
        }))}
      />
    </div>
  );
}

