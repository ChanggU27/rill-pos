"use client";

import { useState } from "react";
import { Loader2 } from "lucide-react";
import type { InventoryItem } from "@/lib/definitions";
import { updateInventoryStock } from "@/lib/actions/inventory";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { InventoryPinModal } from "./iventory-pin-modal";

interface AdjustStockModalProps {
  item: InventoryItem | null;
  isOpen: boolean;
  onClose: () => void;
  onStockUpdated?: (itemId: string, newStock: number) => void;
}

export function AdjustStockModal({
  item,
  isOpen,
  onClose,
  onStockUpdated
}: AdjustStockModalProps) {
  const [prevItem, setPrevItem] = useState(item);
  const [stockVal, setStockVal] = useState<number>(item?.stock ?? 0);
  const [error, setError] = useState<string | null>(null);
  const [isPending, setIsPending] = useState(false);
  const [isPinModalOpen, setIsPinModalOpen] = useState(false);

  if (item !== prevItem) {
    setPrevItem(item);
    setStockVal(item?.stock ?? 0);
    setError(null);
  }

  if (!item) return null;

  const currentStock = item.stock;
  const delta = stockVal - currentStock;
  const isBottle = item.category === "bottled_water";

  const adjustmentPairs = isBottle
    ? [
      { minus: -1, plus: 1 },
      { minus: -12, plus: 12 },
      { minus: -24, plus: 24 },
      { minus: -48, plus: 48 }
    ]
    : [
      { minus: -1, plus: 5 },
      { minus: -5, plus: 10 },
      { minus: -10, plus: 20 },
      { minus: -20, plus: 50 }
    ];

  const applyDelta = (amount: number) => {
    setStockVal((prev) => Math.max(0, prev + amount));
  };


  const handleSave = () => {
    setError(null);


    if (isNaN(stockVal) || stockVal < 0) {
      setError("Please enter a valid non-negative stock quantity.");
      return;
    }

    if (delta === 0) {
      setError("No change detected. Please adjust the stock before saving.");
      return;
    }

    setIsPinModalOpen(true);
  };

  const handleConfirmPin = async (pin: string) => {
    setError(null);
    setIsPending(true);

    try {
      const res = await updateInventoryStock(item.id, stockVal, pin);

      if (!res.success) {
        return { success: false, error: res.error || "Failed to update stock." };
      }

      if (onStockUpdated && res.data) {
        onStockUpdated(item.id, res.data.newStock);
      }

      setIsPinModalOpen(false);
      onClose();
      return { success: true };
    } catch (err) {
      console.error("Adjust stock error:", err);
      return {
        success: false,
        error: "An unexpected error occurred. Please try again."
      };
    } finally {
      setIsPending(false);
    }
  };


  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-md bg-white border border-neutral-200 shadow-xl rounded-xl p-5">
        <DialogHeader className="pb-3 border-b border-neutral-100">
          <DialogTitle className="text-base font-bold text-neutral-900">
            Update Inventory &mdash; {item.name}
          </DialogTitle>
          <DialogDescription className="text-xs text-neutral-500 mt-0.5">
            Current On-Hand:{" "}
            <span className="font-semibold text-neutral-800">
              {currentStock} {item.unit}
            </span>
          </DialogDescription>
        </DialogHeader>

        <div className="py-4 space-y-4">
          {error && (
            <div className="p-2.5 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-700 font-medium">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-stretch">
            <div className="flex flex-col">
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-neutral-500 mb-1.5">
                Set Physical Stock
              </label>
              <div className="flex-1 flex flex-col items-center justify-center bg-neutral-50 border border-neutral-300 rounded-lg p-3 focus-within:ring-2 focus-within:ring-blue-500/20 focus-within:border-neutral-400">
                <input
                  type="number"
                  min={0}
                  value={isNaN(stockVal) ? "" : stockVal}
                  onChange={(e) => {
                    const val = parseInt(e.target.value, 10);
                    setStockVal(isNaN(val) ? 0 : Math.max(0, val));
                  }}
                  disabled={isPending}
                  className="w-full text-center text-3xl font-bold tracking-tight text-neutral-900 bg-transparent focus:outline-none tabular-nums"
                />
                <span className="text-xs font-medium text-neutral-500 mt-1 capitalize">
                  {item.unit}
                </span>
              </div>
            </div>

            <div className="flex flex-col">
              <span className="block text-[11px] font-semibold uppercase tracking-wider text-neutral-500 mb-1.5">
                Quick Adjustments
              </span>
              <div className="grid grid-cols-2 gap-1.5 flex-1 content-center">
                {adjustmentPairs.map((pair, idx) => (
                  <div key={idx} className="contents">
                    <button
                      type="button"
                      onClick={() => applyDelta(pair.minus)}
                      disabled={stockVal <= 0 || isPending}
                      className="py-1.5 px-2 text-xs font-semibold text-rose-700 bg-rose-50 border border-rose-200/80 rounded-md hover:bg-rose-100 transition-colors disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer tabular-nums"
                    >
                      {pair.minus}
                    </button>
                    <button
                      type="button"
                      onClick={() => applyDelta(pair.plus)}
                      disabled={isPending}
                      className="py-1.5 px-2 text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200/80 rounded-md hover:bg-emerald-100 transition-colors disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer tabular-nums"
                    >
                      +{pair.plus}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="p-3 rounded-lg bg-neutral-50 border border-neutral-200 flex items-center justify-between text-xs">
            <span className="text-neutral-500 font-medium">
              Projected Stock:
            </span>
            <div className="font-semibold tabular-nums">
              {delta === 0 ? (
                <span className="text-neutral-600">
                  {stockVal} {item.unit} (No change)
                </span>
              ) : delta > 0 ? (
                <span className="text-emerald-700">
                  {currentStock} &rarr; {stockVal} {item.unit} (+{delta}{" "}
                  incoming)
                </span>
              ) : (
                <span className="text-rose-700">
                  {currentStock} &rarr; {stockVal} {item.unit} ({delta}{" "}
                  deduction)
                </span>
              )}
            </div>
          </div>
        </div>

        <DialogFooter className="gap-2 sm:gap-0 mt-2">
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            disabled={isPending}
            className="mr-1 text-xs"
          >
            Cancel
          </Button>
          <Button
            type="button"
            onClick={handleSave}
            disabled={isPending || delta === 0}
            className="bg-neutral-900 hover:bg-neutral-700 text-white text-xs font-semibold"
          >
            {isPending ? (
              <span className="flex items-center gap-1.5">
                <Loader2 className="size-3.5 animate-spin" />
                Saving...
              </span>
            ) : (
              "Save Stock"
            )}
          </Button>
        </DialogFooter>
      </DialogContent>

      <InventoryPinModal
        isOpen={isPinModalOpen}
        onClose={() => setIsPinModalOpen(false)}
        onConfirm={handleConfirmPin}
        itemName={item.name}
        previousStock={currentStock}
        newStock={stockVal}
        unit={item.unit}
      />
    </Dialog>
  );
}
