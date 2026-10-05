import type { Order } from "@/lib/definitions";
import { formatCurrency, formatDateTime } from "@/lib/utils";

interface OrderCardProps {
  order: Order;
  onSelect?: (order: Order) => void;
}

export function OrderCard({ order, onSelect }: OrderCardProps) {
  const isPaid = order.payment_status === "paid";
  const isCancelled = order.status === "cancelled";

  return (
    <div
      onClick={() => onSelect?.(order)}
      className="p-4 space-y-2.5 hover:bg-neutral-50/50 transition-colors"
    >
      {/* Header: Customer Name, Date, Status */}
      <div className="flex items-start justify-between gap-2">
        <div>
          <span className="font-semibold text-neutral-900 text-xs">
            {order.customer_name || "Walk-in Customer"}
          </span>
          <div className="text-[11px] text-neutral-400 font-mono mt-0.5">
            {formatDateTime(order.created_at)}
          </div>
        </div>
        <div>
          {isCancelled ? (
            <span className="inline-block text-[10px] font-semibold uppercase px-2 py-0.5 rounded bg-neutral-100 text-neutral-400 line-through">
              Cancelled
            </span>
          ) : isPaid ? (
            <span className="inline-block text-[10px] font-semibold uppercase px-2 py-0.5 rounded bg-green-600 text-white shadow-xs">
              Paid
            </span>
          ) : (
            <span className="inline-block text-[10px] font-semibold uppercase px-2 py-0.5 rounded bg-amber-50 text-amber-700 border border-amber-200">
              Unpaid
            </span>
          )}
        </div>
      </div>

      {/* Items Breakdown Tags */}
      <div className="flex items-center gap-1.5 flex-wrap text-xs text-neutral-600">
        {order.slim_refill_qty > 0 && (
          <span className="bg-neutral-100 text-neutral-800 px-1.5 py-0.5 rounded text-[11px] font-medium">
            {order.slim_refill_qty}x Slim
          </span>
        )}
        {order.round_refill_qty > 0 && (
          <span className="bg-neutral-100 text-neutral-800 px-1.5 py-0.5 rounded text-[11px] font-medium">
            {order.round_refill_qty}x Round
          </span>
        )}
        {order.new_round_qty > 0 && (
          <span className="bg-neutral-100 text-neutral-600 px-1.5 py-0.5 rounded text-[11px]">
            +{order.new_round_qty} New Round
          </span>
        )}
        {order.new_slim_qty > 0 && (
          <span className="bg-neutral-100 text-neutral-600 px-1.5 py-0.5 rounded text-[11px]">
            +{order.new_slim_qty} New Slim
          </span>
        )}
        {Boolean(order.bottled_500ml_qty && order.bottled_500ml_qty > 0) && (
          <span className="bg-neutral-100 text-neutral-600 px-1.5 py-0.5 rounded text-[11px]">
            {order.bottled_500ml_qty}x 500ml
          </span>
        )}
        {Boolean(order.bottled_1L_qty && order.bottled_1L_qty > 0) && (
          <span className="bg-neutral-100 text-neutral-600 px-1.5 py-0.5 rounded text-[11px]">
            {order.bottled_1L_qty}x 1L
          </span>
        )}
      </div>

      {/* Footer: Channel & Amount */}
      <div className="flex items-center justify-between pt-1 border-t border-neutral-100 text-xs">
        <span
          className={`inline-block uppercase font-mono text-[10px] font-medium px-2 py-0.5 rounded ${
            order.payment_method === "online"
              ? "text-blue-600 bg-blue-50"
              : "text-emerald-600 bg-emerald-50"
          }`}
        >
          {order.payment_method}
        </span>
        <span className="font-mono font-bold text-neutral-900 tabular-nums">
          {formatCurrency(Number(order.total_amount) || 0)}
        </span>
      </div>
    </div>
  );
}
