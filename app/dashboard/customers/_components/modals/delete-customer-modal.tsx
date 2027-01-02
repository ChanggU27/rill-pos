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
import { deleteCustomer } from "@/lib/actions";
import { DemoPinHint } from "@/components/shared/demo-context";
import { cn } from "@/lib/utils";
import { TrashIcon } from "@heroicons/react/24/outline";

interface DeleteCustomerModalProps {
  customer: {
    id: string;
    name: string;
  } | null;
  isOpen: boolean;
  onClose: () => void;
  onCustomerDeleted?: (customerId: string) => void;
}

export default function DeleteCustomerModal({
  customer,
  isOpen,
  onClose,
  onCustomerDeleted,
}: DeleteCustomerModalProps) {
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
    if (!customer || pin.length < 4) return;

    setIsPending(true);
    setError("");

    try {
      const res = await deleteCustomer(customer.id, pin);

      setIsPending(false);

      if (!res.success) {
        triggerShake();
        setError(res.error || "Incorrect PIN. Action denied.");
        return;
      }

      if (onCustomerDeleted) {
        onCustomerDeleted(customer.id);
      }

      handleClose();
    } catch (err) {
      console.error(err);
      setIsPending(false);
      setError("An unexpected error occurred.");
    }
  };

  if (!customer) return null;

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && handleClose()}>
      <DialogContent className="sm:max-w-sm">
        <form onSubmit={handleSubmit} className="space-y-4">
          <DialogHeader>
            <div className="flex items-center gap-2 mt-2">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-red-50 text-red-600 border border-red-100 shrink-0">
                <TrashIcon className="h-5 w-5" />
              </div>
              <div>
                <DialogTitle className="text-base font-semibold text-neutral-900">
                  Delete Customer
                </DialogTitle>
                <DialogDescription className="text-xs text-neutral-500 mt-0.5">
                  Note: This action is permanent and cannot be undone.
                </DialogDescription>
              </div>
            </div>
          </DialogHeader>

          <div className="rounded-lg bg-red-50/70 border border-red-200/80 p-3 text-xs text-red-800 leading-relaxed">
            You are about to delete{" "}
            <span className="font-bold text-red-950">{customer.name}</span>.
            Their profile will be archived and removed from active customer and POS directories while preserving past sales and financial ledger history.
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
              className="bg-red-600 hover:bg-red-700 text-white text-xs font-semibold"
            >
              {isPending ? (
                <span className="flex items-center gap-1.5">
                  <Loader2 className="size-3.5 animate-spin" />
                  Verifying...
                </span>
              ) : (
                "Confirm & Delete"
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
