"use client";

import * as React from "react";
import { useState } from "react";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { DemoPinHint } from "@/components/shared/demo-context";
import { cn } from "@/lib/utils";

interface ChangedPriceItem {
  name: string;
  oldPrice: number;
  newPrice: number;
}

interface PricingPinModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (pin: string) => Promise<{ success: boolean; error?: string }>;
  changedItems: ChangedPriceItem[];
}

export function PricingPinModal({
  isOpen,
  onClose,
  onConfirm,
  changedItems,
}: PricingPinModalProps) {
  const [pin, setPin] = useState("");
  const [error, setError] = useState("");
  const [isPending, setIsPending] = useState(false);
  const [isShaking, setIsShaking] = useState(false);

  function triggerShake() {
    setIsShaking(true);
    setTimeout(() => setIsShaking(false), 350);
  }

  const handleClose = () => {
    setPin("");
    setError("");
    setIsPending(false);
    onClose();
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (pin.length < 4 || isPending) return;

    setIsPending(true);
    setError("");

    try {
      const res = await onConfirm(pin);
      setIsPending(false);

      if (!res.success) {
        triggerShake();
        setError(res.error || "Incorrect PIN. Action denied.");
        return;
      }

      handleClose();
    } catch {
      setIsPending(false);
      triggerShake();
      setError("An unexpected error occurred. Please try again.");
    }
  };

  const isSingle = changedItems.length === 1;
  const singleItem = changedItems[0];

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && handleClose()}>
      <DialogContent className="sm:max-w-sm">
        <form onSubmit={handleSubmit} className="space-y-4">
          <DialogHeader>
            <DialogTitle className="text-base font-semibold text-neutral-900">
              Authorize Pricing Update
            </DialogTitle>
          </DialogHeader>

          {/* Detailed Product Update Notice */}
          <div className="rounded-lg bg-neutral-50 border border-neutral-200 p-3 text-xs text-neutral-700 leading-relaxed">
            {isSingle && singleItem ? (
              <>
                You are updating the price for{" "}
                <span className="font-bold text-neutral-900">
                  {singleItem.name}
                </span>:
                <div className="mt-1 font-semibold tabular-nums text-neutral-900">
                  ₱{singleItem.oldPrice.toLocaleString()} &rarr;{" "}
                  <span className="text-emerald-700">
                    ₱{singleItem.newPrice.toLocaleString()}
                  </span>
                </div>
              </>
            ) : (
              <>
                You are updating prices for{" "}
                <span className="font-bold text-neutral-900">
                  {changedItems.map((i) => i.name).join(", ")}
                </span>
                .
              </>
            )}
            <div className="mt-1.5 text-[11px] text-neutral-500">
              All subsequent POS terminal orders will immediately reflect this change.
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold block text-neutral-700">
              Enter Admin PIN to Confirm
            </label>
            <DemoPinHint />
            <input
              type="password"
              inputMode="numeric"
              maxLength={6}
              value={pin}
              onChange={(e) => {
                setPin(e.target.value);
                setError("");
              }}
              autoFocus
              className={cn(
                "h-10 w-full rounded-lg border border-neutral-300 text-center tracking-[0.5em] text-lg font-bold transition-colors focus:outline-none focus:border-neutral-900 focus:ring-2 focus:ring-neutral-900/10",
                error &&
                "border-red-500 focus:border-red-500 focus:ring-red-500/20",
                isShaking && "animate-shake"
              )}
            />

            {error && (
              <p className="text-xs text-red-600 font-medium text-center">
                {error}
              </p>
            )}
          </div>

          <DialogFooter className="gap-2 sm:gap-0 mt-2">
            <Button
              type="button"
              variant="outline"
              onClick={handleClose}
              disabled={isPending}
              className="mr-1 text-xs"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isPending || pin.length < 4}
              className="bg-neutral-900 hover:bg-neutral-800 text-white text-xs font-semibold cursor-pointer"
            >
              {isPending ? (
                <span className="flex items-center gap-1.5">
                  <Loader2 className="size-3.5 animate-spin" />
                  Verifying...
                </span>
              ) : (
                "Confirm & Update"
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
