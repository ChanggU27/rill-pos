"use client";

import { useState, useMemo } from "react";
import type {
  Customer,
  InventoryItem,
  StationPricing
} from "@/lib/definitions";
import {
  PRICING,
  calculateOrderTotal,
  calculateTotalGallons
} from "@/lib/definitions";
import { createOrder } from "@/lib/actions";
import {
  ArrowPathIcon,
  MinusIcon,
  PlusIcon
} from "@heroicons/react/24/outline";
import OrderConfirmModal, {
  type OrderItemSummary
} from "./modals/order-confirm-modal";
import CustomerCombobox from "./refill/customer-combobox";
import { RefillStepper } from "./refill/refill-stepper";
import { FloatingToast } from "@/components/shared/floating-toast";

function StockBadge({ item }: { item?: InventoryItem }) {
  if (!item || item.stock === undefined) return null;
  const { stock, low_stock_threshold } = item;
  return (
    <span
      className={`inline-flex items-center justify-center rounded-full text-[9px] px-1 h-3.5 min-w-[14px] font-bold ${stock === 0
        ? "bg-rose-600 text-white"
        : stock <= (low_stock_threshold ?? 10)
          ? "bg-amber-500 text-white"
          : "bg-neutral-900 text-white"
        }`}
      title={`In stock: ${stock} ${item.unit}`}
    >
      {stock}
    </span>
  );
}

interface RefillPadProps {
  customers: Customer[];
  inventory?: InventoryItem[];
  pricing?: StationPricing;
}

export default function RefillPad({
  customers,
  inventory = [],
  pricing
}: RefillPadProps) {
  const stockMap = useMemo(() => {
    return new Map(inventory.map((item) => [item.id, item]));
  }, [inventory]);

  const activePricing: StationPricing = pricing ?? {
    refill_delivery: PRICING.refillDelivery,
    refill_walk_in: PRICING.refillWalkIn,
    round_container: PRICING.containers.round,
    slim_container: PRICING.containers.slim,
    bottled_500ml: PRICING.bottledWater.size500ml,
    bottled_1l: PRICING.bottledWater.size1L
  };

  const [customerId, setCustomerId] = useState(customers[0]?.id || "");

  // Simple state counters: Station only refills mineral water
  const [roundRefill, setRoundRefill] = useState(0);
  const [slimRefill, setSlimRefill] = useState(0);
  const [newRound, setNewRound] = useState(0);
  const [newSlim, setNewSlim] = useState(0);
  const [bottled500ml, setBottled500ml] = useState(0);
  const [bottled1L, setBottled1L] = useState(0);

  const [paymentMethod, setPaymentMethod] = useState<"cash" | "online">("cash");
  const [paymentStatus, setPaymentStatus] = useState<"paid" | "unpaid">(
    "unpaid"
  );

  const stockRound = stockMap.get("round_5gal")?.stock ?? 0;
  const stockSlim = stockMap.get("slim_5gal")?.stock ?? 0;
  const stock500ml = stockMap.get("bottled_500ml")?.stock ?? 0;
  const stock1L = stockMap.get("bottled_1l")?.stock ?? 0;

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const [isConfirmOpen, setIsConfirmOpen] = useState(false);

  // Single source of truth calculation from definitions.ts
  const totalAmount = calculateOrderTotal(
    {
      roundRefillQty: roundRefill,
      slimRefillQty: slimRefill,
      newRoundQty: newRound,
      newSlimQty: newSlim,
      bottled500mlQty: bottled500ml,
      bottled1LQty: bottled1L
    },
    activePricing
  );

  const totalGallons = calculateTotalGallons({
    roundRefillQty: roundRefill,
    slimRefillQty: slimRefill,
    newRoundQty: newRound,
    newSlimQty: newSlim,
    bottled500mlQty: bottled500ml,
    bottled1LQty: bottled1L
  });
  const selectedCustomer = customers.find((c) => c.id === customerId);

  const handleReset = () => {
    setRoundRefill(0);
    setSlimRefill(0);
    setNewRound(0);
    setNewSlim(0);
    setBottled500ml(0);
    setBottled1L(0);
    setPaymentMethod("cash");
    setPaymentStatus("unpaid");
  };

  const handleReview = () => {
    if (!customerId) {
      setFeedback({ type: "error", message: "Please select a customer." });
      return;
    }

    if (
      roundRefill === 0 &&
      slimRefill === 0 &&
      newRound === 0 &&
      newSlim === 0 &&
      bottled500ml === 0 &&
      bottled1L === 0
    ) {
      setFeedback({
        type: "error",
        message: "Order at least one refill, container, or bottled water."
      });
      return;
    }

    if (newRound > stockRound) {
      setFeedback({
        type: "error",
        message: `Only ${stockRound} New Round container(s) in stock.`
      });
      return;
    }
    if (newSlim > stockSlim) {
      setFeedback({
        type: "error",
        message: `Only ${stockSlim} New Slim container(s) in stock.`
      });
      return;
    }
    if (bottled500ml > stock500ml) {
      setFeedback({
        type: "error",
        message: `Only ${stock500ml} 500ml bottle(s) in stock.`
      });
      return;
    }
    if (bottled1L > stock1L) {
      setFeedback({
        type: "error",
        message: `Only ${stock1L} 1L bottle(s) in stock.`
      });
      return;
    }

    setIsConfirmOpen(true);
  };

  const handleConfirmOrder = async (options: { orderType: "delivery" | "walk_in" }) => {
    setIsSubmitting(true);
    setFeedback(null);

    // walk ins at counter are settled on the spot as paid
    const finalPaymentStatus = options.orderType === "walk_in" ? "paid" : paymentStatus;

    try {
      const res = await createOrder({
        customerId,
        waterType: "mineral",
        orderType: options.orderType,
        roundRefillQty: roundRefill,
        slimRefillQty: slimRefill,
        newRoundQty: newRound,
        newSlimQty: newSlim,
        bottled500mlQty: bottled500ml,
        bottled1LQty: bottled1L,
        paymentMethod,
        paymentStatus: finalPaymentStatus
      });

      if (res.success) {
        setIsConfirmOpen(false);
        handleReset();
        setFeedback({
          type: "success",
          message: options.orderType === "walk_in" ? "Walk-in Order Confirmed!" : "Delivery Order Confirmed!"
        });
      } else {
        setIsConfirmOpen(false);
        setFeedback({
          type: "error",
          message: res.error || "Failed to create order."
        });
      }
    } catch {
      setIsConfirmOpen(false);
      setFeedback({
        type: "error",
        message: "Network error. Please check your connection and try again."
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const orderSummaryItems: OrderItemSummary[] = [
    {
      label: "Round Refill (Mineral)",
      qty: roundRefill,
      unitPrice: activePricing.refill_delivery,
      subtotal: roundRefill * activePricing.refill_delivery
    },
    {
      label: "Slim Refill (Mineral)",
      qty: slimRefill,
      unitPrice: activePricing.refill_delivery,
      subtotal: slimRefill * activePricing.refill_delivery
    },

    {
      label: "New Round Container",
      qty: newRound,
      unitPrice: activePricing.round_container,
      subtotal: newRound * activePricing.round_container
    },
    {
      label: "New Slim Container",
      qty: newSlim,
      unitPrice: activePricing.slim_container,
      subtotal: newSlim * activePricing.slim_container
    },
    {
      label: "Bottled Water 500ml",
      qty: bottled500ml,
      unitPrice: activePricing.bottled_500ml,
      subtotal: bottled500ml * activePricing.bottled_500ml
    },
    {
      label: "Bottled Water 1L",
      qty: bottled1L,
      unitPrice: activePricing.bottled_1l,
      subtotal: bottled1L * activePricing.bottled_1l
    }
  ].filter((item) => item.qty > 0);

  return (
    <div className="rounded-xl border border-neutral-300 bg-white shadow-xs flex flex-col h-full lg:h-[calc(100vh-140px)] sticky top-4 overflow-hidden">
      <FloatingToast
        type={feedback?.type}
        message={feedback?.message}
        onDismiss={() => setFeedback(null)}
      />
      {/* Header */}
      <div className="flex items-center justify-between border-b border-neutral-200 px-4 py-2.5 bg-neutral-50/70 shrink-0">
        <div className="flex items-center gap-2">
          <h2 className="text-sm font-semibold text-neutral-900">Refill Pad</h2>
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

      <div className="flex flex-col flex-1 min-h-0">
        {/* Customer Select */}
        <div className="p-3 border-b border-neutral-100 bg-white shrink-0 space-y-1.5">
          <label className="block text-xs font-medium text-neutral-700">
            Select Customer
          </label>
          <CustomerCombobox
            customers={customers}
            selectedId={customerId}
            onSelect={setCustomerId}
          />
          {selectedCustomer && (
            <div className="rounded-lg bg-neutral-50 border border-neutral-200/80 p-2 text-xs">
              <div className="flex items-center justify-between text-[11px] text-neutral-500">
                <span className="font-medium">Deliver To:</span>
                <span className="tabular-nums">{selectedCustomer.phone}</span>
              </div>
              <div className="text-neutral-900 font-semibold truncate mt-0.5">
                {selectedCustomer.address}
              </div>
            </div>
          )}
        </div>

        {/* Refill Steppers */}
        {/* SCROLLABLE PRODUCTS ZONE */}
        <div className="flex-1 p-3 space-y-3.5 min-h-0 overflow-y-auto max-h-[300px] lg:max-h-none border-b border-neutral-100 lg:border-b-0">
          {/* Water Refills */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold text-neutral-500 uppercase tracking-wider">
                Mineral Water Refills
              </span>
              <span className="text-[11px] font-mono text-neutral-500">
                ₱{activePricing.refill_delivery} Del / ₱{activePricing.refill_walk_in} Walk-in
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <RefillStepper
                label="Round Gallon"
                subtitle={`₱${activePricing.refill_delivery} Del / ₱${activePricing.refill_walk_in} Walk-in`}
                value={roundRefill}
                onChange={setRoundRefill}
              />
              <RefillStepper
                label="Slim Gallon"
                subtitle={`₱${activePricing.refill_delivery} Del / ₱${activePricing.refill_walk_in} Walk-in`}
                value={slimRefill}
                onChange={setSlimRefill}
              />
            </div>
          </div>

          {/* Bottled Water */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold text-neutral-500 uppercase tracking-wider">
                Bottled Water
              </span>
              <span className="text-[11px] font-mono text-neutral-500">
                ₱{activePricing.bottled_500ml}/500ml · ₱
                {activePricing.bottled_1l}/1L
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2">
              {/* 500ml Bottled Water Card */}
              <div className="rounded-lg border border-neutral-200 bg-neutral-50/60 p-2.5">
                <div className="flex items-start justify-between">
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs font-semibold text-neutral-900 block leading-tight">
                        500ml Bottled
                      </span>
                      <StockBadge item={stockMap.get("bottled_500ml")} />
                    </div>
                    <span className="text-[10px] text-neutral-500 font-mono">
                      ₱{activePricing.bottled_500ml}/pc ·{" "}
                      {PRICING.bottledWater.case500mlCount}/cs (₱
                      {activePricing.bottled_500ml *
                        PRICING.bottledWater.case500mlCount}
                      )
                    </span>
                  </div>
                </div>

                {/* Quick Case (+24 / -24) */}
                <div className="mt-1.5 flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() =>
                      setBottled500ml((prev) =>
                        Math.max(0, prev - PRICING.bottledWater.case500mlCount)
                      )
                    }
                    disabled={
                      bottled500ml < PRICING.bottledWater.case500mlCount
                    }
                    className="flex-1 py-0.5 rounded text-[10px] font-medium border border-neutral-200 bg-white hover:bg-neutral-100 disabled:opacity-30 text-neutral-600 transition-colors cursor-pointer"
                  >
                    -Case
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setBottled500ml(
                        (prev) => prev + PRICING.bottledWater.case500mlCount
                      )
                    }
                    disabled={
                      bottled500ml + PRICING.bottledWater.case500mlCount >
                      stock500ml
                    }
                    className="flex-1 py-0.5 rounded text-[10px] font-medium border border-neutral-200 bg-white hover:bg-neutral-100 disabled:opacity-30 text-neutral-700 transition-colors cursor-pointer"
                  >
                    +Case
                  </button>
                </div>

                {/* Individual Piece Stepper */}
                <div className="mt-1.5 flex items-center justify-center gap-4">
                  <button
                    type="button"
                    onClick={() =>
                      setBottled500ml((prev) => Math.max(0, prev - 1))
                    }
                    disabled={bottled500ml === 0}
                    className="flex h-6 w-6 items-center justify-center rounded-md border border-neutral-300 bg-white text-neutral-700 hover:bg-neutral-100 disabled:opacity-40 transition-colors cursor-pointer"
                    aria-label="Decrease 500ml bottle"
                  >
                    <MinusIcon className="h-3.5 w-3.5" />
                  </button>
                  <div className="text-center min-w-[28px]">
                    <span className="text-sm font-bold text-neutral-900 tabular-nums">
                      {bottled500ml}
                    </span>
                    {bottled500ml >= PRICING.bottledWater.case500mlCount && (
                      <div className="text-[9px] text-neutral-500 font-medium">
                        {Math.floor(
                          bottled500ml / PRICING.bottledWater.case500mlCount
                        )}
                        cs
                        {bottled500ml % PRICING.bottledWater.case500mlCount > 0
                          ? ` +${bottled500ml % PRICING.bottledWater.case500mlCount}`
                          : ""}
                      </div>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => setBottled500ml((prev) => prev + 1)}
                    disabled={bottled500ml >= stock500ml}
                    className="flex h-6 w-6 items-center justify-center rounded-md border border-neutral-300 bg-white text-neutral-700 hover:bg-neutral-100 disabled:opacity-40 transition-colors cursor-pointer"
                    aria-label="Increase 500ml bottle"
                  >
                    <PlusIcon className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              {/* 1 Liter Bottled Water Card */}
              <div className="rounded-lg border border-neutral-200 bg-neutral-50/60 p-2.5">
                <div className="flex items-start justify-between">
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs font-semibold text-neutral-900 block leading-tight">
                        1 Liter Bottled
                      </span>
                      <StockBadge item={stockMap.get("bottled_1l")} />
                    </div>
                    <span className="text-[10px] text-neutral-500 font-mono">
                      ₱{activePricing.bottled_1l}/pc ·{" "}
                      {PRICING.bottledWater.case1LCount}/cs (₱
                      {activePricing.bottled_1l *
                        PRICING.bottledWater.case1LCount}
                      )
                    </span>
                  </div>
                </div>

                {/* Quick Case (+12 / -12) */}
                <div className="mt-1.5 flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() =>
                      setBottled1L((prev) =>
                        Math.max(0, prev - PRICING.bottledWater.case1LCount)
                      )
                    }
                    disabled={bottled1L < PRICING.bottledWater.case1LCount}
                    className="flex-1 py-0.5 rounded text-[10px] font-medium border border-neutral-200 bg-white hover:bg-neutral-100 disabled:opacity-30 text-neutral-600 transition-colors cursor-pointer"
                  >
                    -Case
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setBottled1L(
                        (prev) => prev + PRICING.bottledWater.case1LCount
                      )
                    }
                    disabled={
                      bottled1L + PRICING.bottledWater.case1LCount > stock1L
                    }
                    className="flex-1 py-0.5 rounded text-[10px] font-medium border border-neutral-200 bg-white hover:bg-neutral-100 disabled:opacity-30 text-neutral-700 transition-colors cursor-pointer"
                  >
                    +Case
                  </button>
                </div>

                {/* Individual Piece Stepper */}
                <div className="mt-1.5 flex items-center justify-center gap-4">
                  <button
                    type="button"
                    onClick={() =>
                      setBottled1L((prev) => Math.max(0, prev - 1))
                    }
                    disabled={bottled1L === 0}
                    className="flex h-6 w-6 items-center justify-center rounded-md border border-neutral-300 bg-white text-neutral-700 hover:bg-neutral-100 disabled:opacity-40 transition-colors cursor-pointer"
                    aria-label="Decrease 1L bottle"
                  >
                    <MinusIcon className="h-3.5 w-3.5" />
                  </button>
                  <div className="text-center min-w-[28px]">
                    <span className="text-sm font-bold text-neutral-900 tabular-nums">
                      {bottled1L}
                    </span>
                    {bottled1L >= PRICING.bottledWater.case1LCount && (
                      <div className="text-[9px] text-neutral-500 font-medium">
                        {Math.floor(
                          bottled1L / PRICING.bottledWater.case1LCount
                        )}
                        cs
                        {bottled1L % PRICING.bottledWater.case1LCount > 0
                          ? ` +${bottled1L % PRICING.bottledWater.case1LCount}`
                          : ""}
                      </div>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => setBottled1L((prev) => prev + 1)}
                    disabled={bottled1L >= stock1L}
                    className="flex h-6 w-6 items-center justify-center rounded-md border border-neutral-300 bg-white text-neutral-700 hover:bg-neutral-100 disabled:opacity-40 transition-colors cursor-pointer"
                    aria-label="Increase 1L bottle"
                  >
                    <PlusIcon className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* New Containers */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold text-neutral-500 uppercase tracking-wider">
                New Containers
              </span>
              <span className="text-[11px] font-mono text-neutral-500">
                ₱{activePricing.round_container} / container
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <RefillStepper
                label="New Round"
                subtitle={`₱${activePricing.round_container}`}
                value={newRound}
                onChange={setNewRound}
                stock={stockMap.get("round_5gal")?.stock}
                lowStockThreshold={
                  stockMap.get("round_5gal")?.low_stock_threshold
                }
              />
              <RefillStepper
                label="New Slim"
                subtitle={`₱${activePricing.slim_container}`}
                value={newSlim}
                onChange={setNewSlim}
                stock={stockMap.get("slim_5gal")?.stock}
                lowStockThreshold={
                  stockMap.get("slim_5gal")?.low_stock_threshold
                }
              />
            </div>
          </div>
        </div>

        {/* Payment Configuration */}
        <div className="p-3 border-t border-neutral-200 bg-neutral-50/80 shrink-0 space-y-2.5">
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-[11px] font-medium text-neutral-600 mb-1">
                Payment Method
              </label>
              <div className="grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  onClick={() => setPaymentMethod("cash")}
                  className={`rounded-md py-1.5 text-xs font-medium border transition-colors cursor-pointer ${paymentMethod === "cash"
                    ? "bg-emerald-600 text-white border-emerald-600 shadow-xs"
                    : "bg-white text-neutral-700 border-neutral-200 hover:bg-neutral-100"
                    }`}
                >
                  Cash
                </button>
                <button
                  type="button"
                  onClick={() => setPaymentMethod("online")}
                  className={`rounded-md py-1.5 text-xs font-medium border transition-colors cursor-pointer ${paymentMethod === "online"
                    ? "bg-blue-600 text-white border-blue-600 shadow-xs"
                    : "bg-white text-neutral-700 border-neutral-200 hover:bg-neutral-100"
                    }`}
                >
                  Online
                </button>
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-medium text-neutral-600 mb-1">
                Payment Status
              </label>
              <div className="grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  onClick={() => setPaymentStatus("unpaid")}
                  className={`rounded-md py-1.5 text-xs font-medium border transition-colors cursor-pointer ${paymentStatus === "unpaid"
                    ? "bg-amber-100 text-amber-900 border-amber-300 font-semibold"
                    : "bg-white text-neutral-700 border-neutral-200 hover:bg-neutral-100"
                    }`}
                >
                  Unpaid
                </button>
                <button
                  type="button"
                  onClick={() => setPaymentStatus("paid")}
                  className={`rounded-md py-1.5 text-xs font-medium border transition-colors cursor-pointer ${paymentStatus === "paid"
                    ? "bg-emerald-100 text-emerald-900 border-emerald-300 font-semibold"
                    : "bg-white text-neutral-700 border-neutral-200 hover:bg-neutral-100"
                    }`}
                >
                  Paid
                </button>
              </div>
            </div>
          </div>

          <div className="pt-2.5 border-t border-neutral-200 space-y-2">
            <div className="flex items-baseline justify-between">
              <span className="text-xs text-neutral-500 uppercase tracking-wider font-semibold">
                Total ({totalGallons} gal)
              </span>
              <span className="text-2xl font-bold text-neutral-900 tabular-nums">
                ₱{totalAmount.toLocaleString()}
              </span>
            </div>
            <button
              type="button"
              onClick={handleReview}
              disabled={totalAmount === 0 || !customerId}
              className="w-full rounded-lg bg-neutral-900 py-3 text-sm font-semibold text-white shadow-xs hover:bg-neutral-700 disabled:opacity-40 transition-colors cursor-pointer"
            >
              Confirm Order
            </button>
          </div>
        </div>
      </div>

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
        pricing={activePricing}
      />
    </div>
  );
}
