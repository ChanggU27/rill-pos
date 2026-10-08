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
import { updateCustomer } from "@/lib/actions";
import { PencilSquareIcon } from "@heroicons/react/24/outline";

interface EditCustomerModalProps {
  customer: {
    id: string;
    name: string;
    phone: string;
    address: string;
  };
  isOpen: boolean;
  onClose: () => void;
  onCustomerUpdated?: (customer: {
    id: string;
    name: string;
    phone: string;
    address: string;
  }) => void;
}

export default function EditCustomerModal({
  customer,
  isOpen,
  onClose,
  onCustomerUpdated,
}: EditCustomerModalProps) {
  const [name, setName] = useState(customer.name);
  const [phone, setPhone] = useState(customer.phone);
  const [address, setAddress] = useState(customer.address);
  const [isPending, setIsPending] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!name.trim() || !phone.trim() || !address.trim()) {
      setError("All fields including delivery address are required.");
      return;
    }

    setIsPending(true);
    setError("");

    try {
      const res = await updateCustomer({
        id: customer.id,
        name: name.trim(),
        phone: phone.trim(),
        address: address.trim(),
      });

      if (!res.success) {
        setError(res.error || "Failed to update customer.");
        setIsPending(false);
        return;
      }

      if (res.customer && onCustomerUpdated) {
        onCustomerUpdated(res.customer);
      }

      onClose();
    } catch (err) {
      console.error(err);
      setError("An unexpected error occurred.");
      setIsPending(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <div className="flex items-center gap-2 mt-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-neutral-100 text-neutral-800 border border-neutral-200">
              <PencilSquareIcon className="h-5 w-5" />
            </div>
            <div>
              <DialogTitle className="text-base font-semibold text-neutral-900">
                Edit Customer
              </DialogTitle>
              <DialogDescription className="text-xs text-neutral-500">
                Update delivery address or contact information.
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
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:border-neutral-900 focus:ring-2 focus:ring-neutral-900/10"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold uppercase tracking-wider text-neutral-600">
              Contact Number
            </label>
            <input
              type="tel"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:border-neutral-900 focus:ring-2 focus:ring-neutral-900/10"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold uppercase tracking-wider text-neutral-600">
              Delivery Address & Landmark
            </label>
            <textarea
              required
              rows={3}
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:border-neutral-900 focus:ring-2 focus:ring-neutral-900/10 resize-none"
            />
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
                "Update Customer"
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
