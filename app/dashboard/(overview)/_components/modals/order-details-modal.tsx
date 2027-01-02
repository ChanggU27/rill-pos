"use client";

import { PRICING, type Order, type StationPricing } from "@/lib/definitions";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle
} from "@/components/ui/dialog";

interface OrderDetailsModalProps {
  order: Order | null;
  isOpen: boolean;
  onClose: () => void;
  pricing?: StationPricing;
}
export default function OrderDetailsModal({
  order,
  isOpen,
  onClose,
  pricing
}: OrderDetailsModalProps) {
  if (!order) return null;

  const isWalkIn = order.order_type === "walk_in";
  const refillRate = isWalkIn
    ? (pricing?.refill_walk_in ?? PRICING.refillWalkIn)
    : (pricing?.refill_delivery ?? PRICING.refillDelivery);
  const roundContainerRate = pricing?.round_container ?? PRICING.containers.round;
  const slimContainerRate = pricing?.slim_container ?? PRICING.containers.slim;
  const b500Rate = pricing?.bottled_500ml ?? PRICING.bottledWater.size500ml;
  const b1lRate = pricing?.bottled_1l ?? PRICING.bottledWater.size1L;

  const formattedDate = new Date(order.created_at).toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric"
  });

  const formattedTime = new Date(order.created_at).toLocaleTimeString([], {
    hour: "numeric",
    minute: "2-digit"
  });

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <div className="flex items-center justify-between mt-4">
            <div className="flex items-center gap-2">
              <div>
                <DialogTitle className="text-base font-semibold text-neutral-900">
                  Order #{order.id.slice(0, 8).toUpperCase()}
                </DialogTitle>
                <DialogDescription className="text-xs text-neutral-500 flex items-center gap-1 mt-0.5">
                  <span>
                    {formattedDate} at {formattedTime}
                  </span>
                </DialogDescription>
              </div>
            </div>
            <span className="px-2 py-0.5 rounded text-[11px] font-semibold bg-neutral-100 text-neutral-700 border border-neutral-200">
              {order.order_type === "walk_in" ? "Walk-in" : "Delivery"}
            </span>
          </div>
        </DialogHeader>
        {/* Customer & Delivery Destination Card */}
        <div className="rounded-lg bg-neutral-50 border border-neutral-200 p-3 text-xs space-y-1.5">
          <div className="flex items-center justify-between">
            <span className="font-bold text-neutral-900 text-sm">
              {order.customer_name || "Guest Customer"}
            </span>
            {order.customer_phone && (
              <span className="text-neutral-600 font-medium flex items-center gap-1">
                {order.customer_phone}
              </span>
            )}
          </div>
          {order.customer_address && (
            <div className="text-neutral-700 flex items-start gap-1.5 pt-0.5">
              <span className="leading-relaxed">{order.customer_address}</span>
            </div>
          )}
        </div>

        {/* Order Items Breakdown */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-[11px] font-semibold text-neutral-500 uppercase tracking-wider">
            <span>Ordered Items</span>
            {order.water_type && (
              <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase border">
                {order.water_type} Water
              </span>
            )}
          </div>
          <div className="divide-y divide-neutral-100 rounded-lg border border-neutral-200 bg-white overflow-hidden text-xs">
            {order.round_refill_qty > 0 && (
              <div className="flex items-center justify-between px-3 py-2">
                <span className="text-neutral-700">
                  <strong className="text-neutral-900">{order.round_refill_qty}×</strong> Round Refill
                  <span className="text-neutral-400 text-[11px] ml-1.5">(@ ₱{refillRate})</span>
                </span>
                <span className="font-semibold text-neutral-900">
                  ₱{(order.round_refill_qty * refillRate).toLocaleString()}
                </span>
              </div>
            )}
            {order.slim_refill_qty > 0 && (
              <div className="flex items-center justify-between px-3 py-2">
                <span className="text-neutral-700">
                  <strong className="text-neutral-900">{order.slim_refill_qty}×</strong> Slim Refill
                  <span className="text-neutral-400 text-[11px] ml-1.5">(@ ₱{refillRate})</span>
                </span>
                <span className="font-semibold text-neutral-900">
                  ₱{(order.slim_refill_qty * refillRate).toLocaleString()}
                </span>
              </div>
            )}
            {order.new_round_qty > 0 && (
              <div className="flex items-center justify-between px-3 py-2">
                <span className="text-neutral-700">
                  <strong className="text-neutral-900">{order.new_round_qty}×</strong> New Round Container
                  <span className="text-neutral-400 text-[11px] ml-1.5">(@ ₱{roundContainerRate})</span>
                </span>
                <span className="font-semibold text-neutral-900">
                  ₱{(order.new_round_qty * roundContainerRate).toLocaleString()}
                </span>
              </div>
            )}
            {order.new_slim_qty > 0 && (
              <div className="flex items-center justify-between px-3 py-2">
                <span className="text-neutral-700">
                  <strong className="text-neutral-900">{order.new_slim_qty}×</strong> New Slim Container
                  <span className="text-neutral-400 text-[11px] ml-1.5">(@ ₱{slimContainerRate})</span>
                </span>
                <span className="font-semibold text-neutral-900">
                  ₱{(order.new_slim_qty * slimContainerRate).toLocaleString()}
                </span>
              </div>
            )}
            {Boolean(order.bottled_500ml_qty && order.bottled_500ml_qty > 0) && (
              <div className="flex items-center justify-between px-3 py-2">
                <span className="text-neutral-700">
                  <strong className="text-neutral-900">{order.bottled_500ml_qty}×</strong> Bottled Water 500ml
                  <span className="text-neutral-400 text-[11px] ml-1.5">(@ ₱{b500Rate})</span>
                </span>
                <span className="font-semibold text-neutral-900">
                  ₱{((order.bottled_500ml_qty ?? 0) * b500Rate).toLocaleString()}
                </span>
              </div>
            )}
            {Boolean(order.bottled_1L_qty && order.bottled_1L_qty > 0) && (
              <div className="flex items-center justify-between px-3 py-2">
                <span className="text-neutral-700">
                  <strong className="text-neutral-900">{order.bottled_1L_qty}×</strong> Bottled Water 1L
                  <span className="text-neutral-400 text-[11px] ml-1.5">(@ ₱{b1lRate})</span>
                </span>
                <span className="font-semibold text-neutral-900">
                  ₱{((order.bottled_1L_qty ?? 0) * b1lRate).toLocaleString()}
                </span>
              </div>
            )}
          </div>
        </div>
        {/* Payment Summary */}
        <div className="rounded-lg border border-neutral-200 bg-neutral-50/50 p-3 space-y-2 text-xs">
          <div className="flex items-center justify-between">
            <span className="text-neutral-500">Payment Method:</span>
            <span className="font-semibold text-neutral-900 capitalize mr-1">
              {order.payment_method === "cash" ? "Cash" : "Online"}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-neutral-500">Settlement Status:</span>
            <span
              className={`px-2 py-0.5 rounded text-[11px] font-semibold border ${order.payment_status === "paid"
                ? "bg-green-100 text-green-800 border-green-300"
                : "bg-amber-100 text-amber-800 border-amber-300"
                }`}
            >
              {order.payment_status === "paid" ? "Paid" : "Awaiting Rider"}
            </span>
          </div>
          <div className="pt-2 border-t border-neutral-200 flex items-baseline justify-between">
            <span className="text-xs font-bold text-neutral-700 uppercase tracking-wider">
              Total Amount:
            </span>
            <span className="text-xl font-extrabold text-neutral-900">
              ₱{Number(order.total_amount).toLocaleString()}
            </span>
          </div>
        </div>
        <DialogFooter className="mt-2">
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            className="text-xs"
          >
            Close
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
