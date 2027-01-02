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
import { cancelOrder, revertOrderToUnpaid } from "@/lib/actions";
import { DemoPinHint } from "@/components/shared/demo-context";
import { cn } from "@/lib/utils";

interface AuthPinModalProps {
  isOpen: boolean;
  onClose: () => void;
  action: "cancel" | "undo";
  orderId: string;
  customerName: string;
  amount: number;
}

export function AuthPinModal({
  isOpen,
  onClose,
  action,
  orderId,
  customerName,
  amount,
}: AuthPinModalProps) {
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

  const handleSubmit = async (e: React.SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (pin.length < 4) return;

    setIsPending(true);
    setError("");

    const res =
      action === "cancel"
        ? await cancelOrder(orderId, pin)
        : await revertOrderToUnpaid(orderId, pin);

    setIsPending(false);

    if (!res.success) {
      triggerShake();
      setError(res.error || "Action denied.");
      return;
    }

    handleClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && handleClose()}>
      <DialogContent className="sm:max-w-sm">
        <form onSubmit={handleSubmit} className="space-y-4">
          <DialogHeader>
            <DialogTitle>
              {action === "cancel"
                ? "Authorize Order Cancellation"
                : "Authorize Payment Revert"}
            </DialogTitle>
            <DialogDescription>
              {action === "cancel" ? "Cancelling" : "Reverting to unpaid"}:{" "}
              <span className="font-semibold text-foreground">
                {customerName}
              </span>{" "}
              · ₱{amount.toLocaleString()}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold block">
              Enter Admin PIN
            </label>
            <DemoPinHint />
            <input
              type="password"
              maxLength={6}
              value={pin}
              onChange={(e) => {
                setPin(e.target.value);
                setError("");
              }}
              autoFocus
              className={cn(
                "h-10 w-full rounded-lg border border-neutral-300 text-center tracking-[0.5em] text-lg font-bold transition-colors focus:outline-none focus:border-neutral-900",
                error && "border-red-500 focus:border-red-500",
                isShaking && "animate-shake",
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
              className={cn(
                "text-white text-xs font-semibold",
                action === "cancel"
                  ? "bg-red-600 hover:bg-red-700"
                  : "bg-neutral-900 hover:bg-neutral-700"
              )}
            >
              {isPending ? (
                <span className="flex items-center gap-1.5">
                  <Loader2 className="size-3.5 animate-spin" />
                  Verifying...
                </span>
              ) : action === "cancel" ? (
                "Confirm Cancellation"
              ) : (
                "Confirm & Revert"
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
