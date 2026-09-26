"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export interface OrderItemSummary {
  label: string;
  qty: number;
  unitPrice: number;
  subtotal: number;
}

interface OrderConfirmModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  isSubmitting: boolean;
  error?: string | null;
  customerName: string;
  customerPhone: string;
  customerAddress: string;
  items: OrderItemSummary[];
  totalAmount: number;
  paymentMethod: "cash" | "online";
  paymentStatus: "paid" | "unpaid";
}

export default function OrderConfirmModal({
  isOpen,
  onClose,
  onConfirm,
  isSubmitting,
  error,
  customerName,
  customerPhone,
  customerAddress,
  items,
  totalAmount,
  paymentMethod,
  paymentStatus,
}: OrderConfirmModalProps) {
  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <div className="flex items-center gap-2">
            <div>
              <DialogTitle className="text-base font-semibold text-neutral-900">
                Confirm Delivery
              </DialogTitle>
              <DialogDescription className="text-xs text-neutral-500">
                Review order details before confirming the order.
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>
        {/* Customer & Delivery Destination Card */}
        <div className="rounded-lg bg-neutral-50 border border-neutral-200 p-3 text-xs space-y-1">
          <div className="flex items-center justify-between">
            <span className="font-semibold text-neutral-900 text-sm">
              {customerName}
            </span>
            <span className="text-neutral-500 font-medium">
              {customerPhone}
            </span>
          </div>
          <div className="text-neutral-600">
            <span className="text-neutral-400 font-normal">Deliver to: </span>
            <span className="font-medium text-neutral-800">
              {customerAddress}
            </span>
          </div>
        </div>

        {/* Order Line Items */}
        <div className="space-y-1.5">
          <div className="text-[11px] font-semibold text-neutral-500 uppercase tracking-wider">
            Order Items
          </div>
          <div className="divide-y divide-neutral-100 rounded-lg border border-neutral-200 bg-white overflow-hidden">
            {items.map((item, index) => (
              <div
                key={index}
                className="flex items-center justify-between px-3 py-2 text-xs"
              >
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-neutral-900">
                    {item.qty}×
                  </span>
                  <span className="text-neutral-700">{item.label}</span>
                  <span className="text-neutral-400 text-[11px]">
                    (@ ₱{item.unitPrice})
                  </span>
                </div>
                <span className="font-medium text-neutral-900">
                  ₱{item.subtotal.toLocaleString()}
                </span>
              </div>
            ))}
          </div>
        </div>
        {/* Payment Details & Total */}
        <div className="rounded-lg border border-neutral-200 bg-neutral-50/50 p-3 space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="text-neutral-500">Payment Method:</span>
            <span className="font-medium text-neutral-900">
              {paymentMethod === "cash" ? "Cash" : "GCash / Online"}
            </span>
          </div>
          <div className="flex items-center justify-between text-xs">
            <span className="text-neutral-500">Payment Settlement:</span>
            <span
              className={`px-2 py-0.5 rounded text-[11px] font-semibold border ${
                paymentStatus === "paid"
                  ? "bg-green-100 text-green-800 border-green-300"
                  : "bg-amber-100 text-amber-800 border-amber-300"
              }`}
            >
              {paymentStatus === "paid" ? "Paid" : "Unpaid"}
            </span>
          </div>
          <div className="pt-2 border-t border-neutral-200 flex items-baseline justify-between">
            <span className="text-xs font-bold text-neutral-700 uppercase tracking-wider">
              Total Due:
            </span>
            <span className="text-xl font-extrabold text-neutral-900">
              ₱{totalAmount.toLocaleString()}
            </span>
          </div>
        </div>

        {/* Error fallback alert */}
        {error && (
          <div className="rounded-md bg-red-50 border-red-200 p-2.5 text-xs text-red-700 font-medium flex items-center gap-2">
            <span>⚠️</span>
            <span>{error}</span>
          </div>
        )}

        <DialogFooter className="gap-2 sm:gap-0 mt-2">
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            disabled={isSubmitting}
            className="mr-1 text-xs"
          >
            Back to Edit
          </Button>
          <Button
            type="button"
            onClick={onConfirm}
            disabled={isSubmitting}
            className="bg-neutral-900 hover:bg-neutral-700 text-white text-xs font-semibold"
          >
            {isSubmitting ? (
              <span className="flex items-center gap-1.5">
                <span className="h-3 w-3 animate-spin rounded-full border-2 border-white border-t-transparent" />
                Confirming...
              </span>
            ) : (
              "Confirm Order"
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
