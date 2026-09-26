"use client";

import { useState } from "react";
import type { Customer } from "@/lib/definitions";
import { PRICING, calculateOrderTotal } from "@/lib/definitions";
import { createOrder } from "@/lib/actions";
import { ArrowPathIcon } from "@heroicons/react/24/outline";
import OrderConfirmModal, {
  type OrderItemSummary,
} from "./modals/order-confirm-modal";
import CustomerCombobox from "./refill/customer-combobox";
import { RefillStepper } from "./refill/refill-stepper";

interface RefillPadProps {
  customers: Customer[];
}

export default function RefillPad({ customers }: RefillPadProps) {
  const [customerId, setCustomerId] = useState(customers[0]?.id || "");

  // Simple state counters: Station only refills mineral water
  const [roundRefill, setRoundRefill] = useState(0);
  const [slimRefill, setSlimRefill] = useState(0);
  const [newRound, setNewRound] = useState(0);
  const [newSlim, setNewSlim] = useState(0);

  const [paymentMethod, setPaymentMethod] = useState<"cash" | "online">("cash");
  const [paymentStatus, setPaymentStatus] = useState<"paid" | "unpaid">(
    "unpaid",
  );

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const [isConfirmOpen, setIsConfirmOpen] = useState(false);

  // Single source of truth calculation from definitions.ts
  const totalAmount = calculateOrderTotal({
    roundRefillQty: roundRefill,
    slimRefillQty: slimRefill,
    newRoundQty: newRound,
    newSlimQty: newSlim,
  });

  const totalGallons = (roundRefill + slimRefill + newRound + newSlim) * 5;
  const selectedCustomer = customers.find((c) => c.id === customerId);

  const handleReset = () => {
    setRoundRefill(0);
    setSlimRefill(0);
    setNewRound(0);
    setNewSlim(0);
    setPaymentMethod("cash");
    setPaymentStatus("unpaid");
    setFeedback(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!customerId) {
      setFeedback({ type: "error", message: "Please select a customer." });
      return;
    }

    if (
      roundRefill === 0 &&
      slimRefill === 0 &&
      newRound === 0 &&
      newSlim === 0
    ) {
      setFeedback({
        type: "error",
        message: "Order at least one refill or container.",
      });
      return;
    }

    setIsConfirmOpen(true);
  };

  const handleConfirmOrder = async () => {
    setIsSubmitting(true);
    setFeedback(null);

    const res = await createOrder({
      customerId,
      waterType: "mineral",
      roundRefillQty: roundRefill,
      slimRefillQty: slimRefill,
      newRoundQty: newRound,
      newSlimQty: newSlim,
      paymentMethod,
      paymentStatus,
    });

    setIsSubmitting(false);

    if (res.success) {
      setIsConfirmOpen(false);
      setFeedback({ type: "success", message: "Order Confirmed!" });
      handleReset();
      setTimeout(() => setFeedback(null), 3000);
    } else {
      setFeedback({
        type: "error",
        message: res.error || "Failed to create order.",
      });
    }
  };

  const orderSummaryItems: OrderItemSummary[] = [
    {
      label: "Round Refill (Mineral)",
      qty: roundRefill,
      unitPrice: PRICING.refill,
      subtotal: roundRefill * PRICING.refill,
    },
    {
      label: "Slim Refill (Mineral)",
      qty: slimRefill,
      unitPrice: PRICING.refill,
      subtotal: slimRefill * PRICING.refill,
    },
    {
      label: "New Round Container",
      qty: newRound,
      unitPrice: PRICING.containers.round,
      subtotal: newRound * PRICING.containers.round,
    },
    {
      label: "New Slim Container",
      qty: newSlim,
      unitPrice: PRICING.containers.slim,
      subtotal: newSlim * PRICING.containers.slim,
    },
  ].filter((item) => item.qty > 0);

  return (
    <div className="rounded-lg border border-neutral-300 bg-white overflow-hidden flex flex-col md:max-h-[700px]">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-neutral-200 px-4 py-2 bg-neutral-50/50">
        <div className="flex items-center gap-2">
          <h2 className="text-sm font-semibold text-neutral-900">Refill Pad</h2>
          {feedback && (
            <span
              className={`text-xs px-2 py-0.5 rounded-full border ${
                feedback.type === "success"
                  ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                  : "bg-red-50 text-red-700 border-red-200"
              }`}
            >
              {feedback.message}
            </span>
          )}
        </div>
        <button
          type="button"
          onClick={handleReset}
          className="inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-xs text-neutral-500 hover:text-neutral-700 hover:bg-neutral-100 transition-colors"
          title="Reset pad"
        >
          <ArrowPathIcon className="h-3.5 w-3.5" />
          Reset
        </button>
      </div>

      <form onSubmit={handleSubmit} className="p-3 flex flex-col gap-2.5">
        {/* Customer Select */}
        <div>
          <label className="block text-xs font-medium text-neutral-700 mb-0.5">
            Select Customer
          </label>
          <CustomerCombobox
            customers={customers}
            selectedId={customerId}
            onSelect={setCustomerId}
          />

          {selectedCustomer && (
            <div className="mt-1.5 rounded-md bg-neutral-50 border border-neutral-200 p-2 text-xs">
              <div className="text-neutral-500 font-medium text-[11px]">
                Delivery To:
              </div>
              <div className="text-neutral-900 font-semibold truncate">
                {selectedCustomer.address}
              </div>
              <div className="text-neutral-500 text-[11px]">
                Contact: {selectedCustomer.phone}
              </div>
            </div>
          )}
        </div>

        {/* Refill Steppers */}
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold text-neutral-500 uppercase tracking-wider">
              Mineral Water Refills (₱{PRICING.refill})
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <RefillStepper
              label="Round Gallon"
              subtitle="Refill"
              value={roundRefill}
              onChange={setRoundRefill}
            />
            <RefillStepper
              label="Slim Gallon"
              subtitle="Refill"
              value={slimRefill}
              onChange={setSlimRefill}
            />
          </div>

          {/* New Containers */}
          <div className="text-[11px] font-semibold text-neutral-500 uppercase tracking-wider mt-0.5">
            New Containers
          </div>

          <div className="grid grid-cols-2 gap-2">
            <RefillStepper
              label="New Round"
              subtitle={`₱${PRICING.containers.round} / container`}
              value={newRound}
              onChange={setNewRound}
            />
            <RefillStepper
              label="New Slim"
              subtitle={`₱${PRICING.containers.slim} / container`}
              value={newSlim}
              onChange={setNewSlim}
            />
          </div>
        </div>

        {/* Payment Configuration */}
        <div className="flex flex-col gap-2 pt-2 border-t border-neutral-200">
          <div>
            <label className="block text-xs font-medium text-neutral-700 mb-1">
              Payment Method
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setPaymentMethod("cash")}
                className={`rounded-md py-1.5 text-xs font-medium border transition-colors ${
                  paymentMethod === "cash"
                    ? "bg-emerald-600 text-white border-emerald-600 shadow-xs"
                    : "bg-white text-neutral-700 border-neutral-300 hover:bg-neutral-50"
                }`}
              >
                Cash
              </button>
              <button
                type="button"
                onClick={() => setPaymentMethod("online")}
                className={`rounded-md p-4 text-xs font-medium border transition-colors ${
                  paymentMethod === "online"
                    ? "bg-blue-600 text-white border-blue-600 shadow-xs"
                    : "bg-white text-neutral-700 border-neutral-300 hover:bg-neutral-50"
                }`}
              >
                Online
              </button>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-neutral-700 mb-1">
              Payment Settlement
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setPaymentStatus("unpaid")}
                className={`rounded-md p-4 text-xs font-medium border transition-colors ${
                  paymentStatus === "unpaid"
                    ? "bg-amber-50 text-amber-900 border-amber-300 font-semibold"
                    : "bg-white text-neutral-700 border-neutral-300 hover:bg-neutral-50"
                }`}
              >
                Unpaid
              </button>
              <button
                type="button"
                onClick={() => setPaymentStatus("paid")}
                className={`rounded-md p-3 text-xs font-medium border transition-colors ${
                  paymentStatus === "paid"
                    ? "bg-green-100 text-green-900 border-green-300 font-semibold"
                    : "bg-white text-neutral-700 border-neutral-300 hover:bg-neutral-50"
                }`}
              >
                Paid
              </button>
            </div>
          </div>
        </div>

        {/* Total & Submit Button */}
        <div className="mt-2 pt-3 border-t border-neutral-200 space-y-3">
          <div className="flex items-baseline justify-between">
            <span className="text-xs text-neutral-500 uppercase tracking-wider font-semibold">
              Total({totalGallons} gal)
            </span>
            <span className="text-2xl font-bold text-neutral-900">
              ₱{totalAmount.toLocaleString()}
            </span>
          </div>

          <button
            type="submit"
            disabled={totalAmount === 0 || !customerId}
            className="w-full rounded-lg bg-neutral-900 p-4 text-sm font-semibold text-white shadow-xs hover:bg-neutral-700 disabled:opacity-40 transition-colors cursor-pointer"
          >
            Confirm Order
          </button>
        </div>
      </form>

      {/* Confirmation Modal */}
      <OrderConfirmModal
        isOpen={isConfirmOpen}
        onClose={() => setIsConfirmOpen(false)}
        onConfirm={handleConfirmOrder}
        isSubmitting={isSubmitting}
        customerName={selectedCustomer?.name || "Customer"}
        customerPhone={selectedCustomer?.phone ?? ""}
        customerAddress={selectedCustomer?.address ?? ""}
        items={orderSummaryItems}
        totalAmount={totalAmount}
        paymentMethod={paymentMethod}
        paymentStatus={paymentStatus}
      />
    </div>
  );
}
