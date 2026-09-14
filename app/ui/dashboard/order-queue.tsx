"use-client";

import { useState } from "react";
import type { Order } from "@/lib/definitions";
import { MagnifyingGlassIcon, XMarkIcon } from "@heroicons/react/24/outline";
import { markOrderPaid, revertOrderToUnpaid, cancelOrder } from "@/lib/actions";

interface OrderQueueProps {
  orders: Order[];
}

export default function OrderQueue({ orders }: OrderQueueProps) {
  return (
    <div className="rounded-lg border border-neutral-300 bg-white overflow-hidden">
      <div className="flex flex-col gap-2.5 border-b border-neutral-200 bg-white px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2">
          <div className="inline-flex items-center gap-2 font-medium ">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-green-400 opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-green-500" />
            </span>
            <span>Live Order Queue</span>
          </div>
          <span className="rounded-md border border-neutral-300 px-2 py-0.5 text-xs">
            {orders.length} active
          </span>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex rounded-lg border border-neutral-200 bg-neutral-50 p-0.5 text-xs">
            <button
              type="button"
              className="bg-white font-semibold px-2.5 py-1 rounded-md shadow-xs"
            >
              All
            </button>
            <button
              type="button"
              className="px-2.5 py-1 hover:bg-white/50 rounded-md"
            >
              Pending
            </button>
            <button
              type="button"
              className="px-2.5 py-1 hover:bg-white/50 rounded-md"
            >
              Delivery
            </button>
            <button
              type="button"
              className="px-2.5 py-1 hover:bg-white/50 rounded-md"
            >
              Pick-up
            </button>
          </div>

          <div className="relative">
            <MagnifyingGlassIcon className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-neutral-400" />
            <input
              type="text"
              placeholder="Search orders..."
              className="h-7 w-36 rounded-lg border border-neutral-300 bg-white pl-8 pr-2.5 text-xs focus:outline-none focus:border-neutral-500"
            />
          </div>
        </div>
      </div>

      <div className="divide-y divide-neutral-200 text-xs max-h-[275px] overflow-y-auto">
        {orders.length === 0 ? (
          <div className="p-8 text-center text-sm">
            No active orders in queue.
          </div>
        ) : (
          orders.map((order) => {
            const remitCash = markOrderPaid.bind(null, order.id, "cash");
            const remitOnline = markOrderPaid.bind(null, order.id, "online");
            const revertPayment = revertOrderToUnpaid.bind(null, order.id);
            const cancelThisOrder = cancelOrder.bind(null, order.id);

            return (
              <div
                key={order.id}
                className="relative p-3.5 pr-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 hover:bg-neutral-50 transition-colors"
              >
                {/* Cancel "x" button at top-right */}
                <form
                  action={cancelThisOrder}
                  className="absolute top-2.5 right-2.5"
                >
                  <button
                    type="submit"
                    title="Cancel order"
                    className="text-neutral-400 hover:text-neutral-700 hover:bg-neutral-200/60 rounded p-0.5 transition-colors cursor-pointer"
                  >
                    <XMarkIcon className="h-3.5 w-3.5" />
                  </button>
                </form>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-sm">
                      {order.customer_name}
                    </span>
                  </div>

                  <div className="text-xs text-slate-600 mt-1 flex items-center gap-2">
                    <span>
                      {new Date(order.created_at).toLocaleTimeString([], {
                        hour: "numeric",
                        minute: "2-digit",
                      })}
                    </span>
                    <span>·</span>
                    <span>{order.customer_phone}</span>

                    {order.customer_address && (
                      <>
                        <span>·</span>
                        <span className="truncate max-w-[200px]">
                          {order.customer_address}
                        </span>
                      </>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-1.5 text-xs flex-wrap">
                  {order.round_refill_qty > 0 && (
                    <span className="border border-neutral-300 bg-white px-2 py-0.5 rounded">
                      {order.round_refill_qty}x Round
                    </span>
                  )}
                  {order.slim_refill_qty > 0 && (
                    <span className="border border-neutral-300 bg-white px-2 py-0.5 rounded">
                      {order.slim_refill_qty}x Slim
                    </span>
                  )}
                  {order.new_round_qty > 0 && (
                    <span className="border border-neutral-300 bg-white px-2 py-0.5 rounded">
                      +{order.new_round_qty} New Round
                    </span>
                  )}
                  {order.new_slim_qty > 0 && (
                    <span className="border border-neutral-300 bg-white px-2 py-0.5 rounded">
                      +{order.new_slim_qty} New Slim
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-3">
                  <div className="text-right">
                    <p className="font-semibold text-sm">
                      ₱{order.total_amount.toLocaleString()}
                    </p>
                    {order.payment_status === "unpaid" ? (
                      <span className="text-[11px] text-amber-800 bg-amber-50 border border-amber-200 px-1.5 py-0.5 rounded">
                        Awaiting Rider
                      </span>
                    ) : (
                      <span className="text-xs text-slate-600">
                        {order.payment_method === "cash" ? "Cash" : "Online"} ·
                        Paid
                      </span>
                    )}
                  </div>
                  {order.payment_status === "unpaid" ? (
                    <div className="flex items-center gap-1 border border-neutral-300 rounded-lg p-0.5 bg-white">
                      <form action={remitCash}>
                        <button
                          type="submit"
                          title="Remit as Cash"
                          className="px-2 py-1 hover:bg-neutral-100 rounded text-xs font-semibold cursor-pointer"
                        >
                          + Cash
                        </button>
                      </form>

                      <span className="text-neutral-300">|</span>
                      <form action={remitOnline}>
                        <button
                          type="submit"
                          title="Remit as Online"
                          className="px-2 py-1 hover:bg-neutral-100 rounded text-xs font-semibold cursor-pointer"
                        >
                          + Online
                        </button>
                      </form>
                    </div>
                  ) : (
                    <div className="flex items-center gap-1.5">
                      <form action={revertPayment}>
                        <button
                          type="submit"
                          title="Revert to unpaid"
                          className="text-xs text-neutral-500 hover:text-neutral-900 border border-neutral-300 hover:bg-neutral-100 px-1.5 py-0.5 rounded transition-colors cursor-pointer"
                        >
                          Undo
                        </button>
                      </form>
                      <span className="border border-green-600 bg-green-300 px-2 py-0.5 rounded text-xs">
                        Completed
                      </span>
                    </div>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
