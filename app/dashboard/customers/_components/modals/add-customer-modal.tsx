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
import { createCustomer } from "@/lib/actions";
import { UserPlusIcon } from "@heroicons/react/24/outline";

interface AddCustomerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCustomerCreated?: (customer: { id: string; name: string }) => void;
}

export default function AddCustomerModal({
  isOpen,
  onClose,
  onCustomerCreated,
}: AddCustomerModalProps) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [isPending, setIsPending] = useState(false);
  const [error, setError] = useState("");

  const resetForm = () => {
    setName("");
    setPhone("");
    setAddress("");
    setError("");
    setIsPending(false);
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!name.trim() || !phone.trim() || !address.trim()) {
      setError("Please fill out all fields. Address is required for delivery.");
      return;
    }

    setIsPending(true);
    setError("");

    try {
      const res = await createCustomer({
        name: name
          .trim()
          .toLowerCase()
          .replace(/\b\w/g, (char) => char.toUpperCase()),
        phone: phone.trim(),
        address: address.trim(),
      });

      if (!res.success) {
        setError(res.error || "Failed to add customer.");
        setIsPending(false);
        return;
      }

      if (res.customer && onCustomerCreated) {
        onCustomerCreated(res.customer);
      }

      handleClose();
    } catch (err) {
      console.error(err);
      setError("An unexpected error occurred.");
      setIsPending(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && handleClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <div className="flex items-center gap-2 mt-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-neutral-100 text-neutral-800 border border-neutral-200">
              <UserPlusIcon className="h-5 w-5" />
            </div>
            <div>
              <DialogTitle className="text-base font-semibold text-neutral-900">
                Add New Customer
              </DialogTitle>
              <DialogDescription className="text-xs text-neutral-500">
                Enter delivery and contact details for delivery.
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 pt-2">
          {error && (
            <div className="rounded-lg bg-red-50 border border-red-200 p-2.5 text-xs font-medium text-red-700">
              {error}
            </div>
          )}

          <div className="space-y-1.5">
            <label className="text-xs font-semibold uppercase tracking-wider text-neutral-600">
              Full Name
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Maria Santos"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:border-neutral-900 focus:ring-2 focus:ring-neutral-900/10 capitalize"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold uppercase tracking-wider text-neutral-600">
              Contact Number
            </label>
            <input
              type="tel"
              required
              placeholder="e.g. 0917 123 4567"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:border-neutral-900 focus:ring-2 focus:ring-neutral-900/10"
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold uppercase tracking-wider text-neutral-600">
                Delivery Address & Landmark
              </label>
              <span className="text-[10px] font-semibold text-red-600 bg-red-50 px-1.5 py-0.5 rounded">
                Required
              </span>
            </div>
            <textarea
              required
              rows={3}
              placeholder="e.g. Block 4 Lot 12 Sunshine St., Brgy. San Antonio (Green gate near bakery)"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:border-neutral-900 focus:ring-2 focus:ring-neutral-900/10 resize-none"
            />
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
              disabled={isPending}
              className="bg-neutral-900 hover:bg-neutral-700 text-white text-xs font-semibold"
            >
              {isPending ? (
                <span className="flex items-center gap-1.5">
                  <Loader2 className="size-3.5 animate-spin" />
                  Saving...
                </span>
              ) : (
                "Save Customer"
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
