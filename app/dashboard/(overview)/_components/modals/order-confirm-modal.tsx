"use client";

import * as React from "react";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle
} from "@/components/ui/dialog";
import { PRICING, type StationPricing } from "@/lib/definitions";


export interface OrderItemSummary {
  label: string;
  qty: number;
  unitPrice: number;
  subtotal: number;
}

interface OrderConfirmModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (options: { orderType: "delivery" | "walk_in" }) => void;
  isSubmitting: boolean;
  error?: string | null;
  customerName: string;
  customerPhone: string;
  customerAddress: string;
  items: OrderItemSummary[];
  totalAmount: number;
  paymentMethod: "cash" | "online";
  paymentStatus: "paid" | "unpaid";
  pricing?: StationPricing;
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
  paymentMethod,
  paymentStatus,
  pricing
}: OrderConfirmModalProps) {
  const [orderType, setOrderType] = React.useState<"delivery" | "walk_in">("delivery");

  const isWalkIn = orderType === "walk_in";
  const refillRate = isWalkIn
    ? (pricing?.refill_walk_in ?? PRICING.refillWalkIn)
    : (pricing?.refill_delivery ?? PRICING.refillDelivery);
  const displayItems = items.map((item) => {
    if (item.label.includes("Refill")) {
      return {
        ...item,
        unitPrice: refillRate,
        subtotal: item.qty * refillRate
      };
    }
    return item;
  });
  const displayTotal = displayItems.reduce((sum, item) => sum + item.subtotal, 0);
  const displayPaymentStatus = isWalkIn ? "paid" : paymentStatus;

  // Reset to delivery whenever opened
  React.useEffect(() => {
    if (isOpen) {
      setOrderType("delivery");
    }
  }, [isOpen]);

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-md">
        <div className="space-y-1.5">
          <label className="text-[11px] font-semibold text-neutral-500 uppercase tracking-wider">
            Fulfillment Type
          </label>
          <div className="grid grid-cols-2 gap-1.5 p-1 bg-neutral-100 rounded-lg border border-neutral-200">
            <button
              type="button"
              onClick={() => setOrderType("delivery")}
              className={`py-1.5 px-3 rounded-md text-xs font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${orderType === "delivery"
                ? "bg-white text-neutral-900 shadow-xs border border-neutral-200/80"
                : "text-neutral-500 hover:text-neutral-800"
                }`}
            >
              <span>Delivery</span>
            </button>
            <button
              type="button"
              onClick={() => setOrderType("walk_in")}
              className={`py-1.5 px-3 rounded-md text-xs font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${orderType === "walk_in"
                ? "bg-white text-neutral-900 shadow-xs border border-neutral-200/80"
                : "text-neutral-500 hover:text-neutral-800"
                }`}
            >
              <span>Walk-in</span>
            </button>
          </div>
        </div>

        <DialogHeader>
          <div className="flex items-center gap-2">
            <div>
              <DialogTitle className="text-base font-semibold text-neutral-900">
                Confirm Order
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
            <span className="text-neutral-400 font-normal">
              {orderType === "walk_in" ? "Fulfillment: " : "Deliver to: "}
            </span>
            <span className="font-medium text-neutral-800">
              {orderType === "walk_in"
                ? "Counter Pick-up / Walk-in Station"
                : customerAddress}
            </span>
          </div>
        </div>

        {/* Order Line Items */}
        <div className="space-y-1.5">
          <div className="text-[11px] font-semibold text-neutral-500 uppercase tracking-wider">
            Order Items
          </div>
          <div className="divide-y divide-neutral-100 rounded-lg border border-neutral-200 bg-white overflow-hidden">
            {displayItems.map((item, index) => (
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
              {paymentMethod === "cash" ? "Cash" : "Online"}
            </span>
          </div>
          <div className="flex items-center justify-between text-xs">
            <span className="text-neutral-500">Payment Settlement:</span>
            <span
              className={`px-2 py-0.5 rounded text-[11px] font-semibold border ${displayPaymentStatus === "paid"
                ? "bg-green-100 text-green-800 border-green-300"
                : "bg-amber-100 text-amber-800 border-amber-300"
                }`}
            >
              {displayPaymentStatus === "paid" ? "Paid" : "Unpaid"}
            </span>
          </div>
          <div className="pt-2 border-t border-neutral-200 flex items-baseline justify-between">
            <span className="text-xs font-bold text-neutral-700 uppercase tracking-wider">
              Total Due:
            </span>
            <span className="text-xl font-extrabold text-neutral-900">
              ₱{displayTotal.toLocaleString()}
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
            onClick={() => onConfirm({ orderType })}
            disabled={isSubmitting}
            className="bg-neutral-900 hover:bg-neutral-700 text-white text-xs font-semibold"
          >
            {isSubmitting ? (
              <span className="flex items-center gap-1.5">
                <Loader2 className="size-3.5 animate-spin" />
                Confirming...
              </span>
            ) : (
              orderType === "walk_in" ? "Confirm Walk-in order" : "Confirm Delivery Order"
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
