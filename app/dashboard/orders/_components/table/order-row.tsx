import type { Order } from "@/lib/definitions";
import { formatCurrency, formatDateTime } from "@/lib/utils";

interface OrderTableRowProps {
  order: Order;
  onSelect?: (order: Order) => void;
}

export function OrderTableRow({ order, onSelect }: OrderTableRowProps) {
  const isPaid = order.payment_status === "paid";
  const isCancelled = order.status === "cancelled";

  return (
    <tr
      onClick={() => onSelect?.(order)}
      className="hover:bg-neutral-50/80 transition-colors"
    >
      <td className="py-3 px-4 text-neutral-600 font-mono whitespace-nowrap">
        {formatDateTime(order.created_at)}
      </td>
      <td className="py-3 px-4">
        <div className="flex items-center gap-1.5">
          <span className="font-semibold text-neutral-900">
            {order.customer_name || "Walk-in Customer"}
          </span>
          <span className="px-1.5 py-0.5 rounded text-[10px] font-semibold border border-neutral-200 bg-neutral-100 text-neutral-700">
            {order.order_type === "walk_in" ? "Walk-in" : "Delivery"}
          </span>
        </div>
        {order.customer_phone && (
          <div className="text-[11px] text-neutral-400 font-mono">
            {order.customer_phone}
          </div>
        )}
      </td>
      <td className="py-3 px-4 text-neutral-700">
        <div className="flex items-center gap-1.5 flex-wrap">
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
      </td>
      <td className="py-3 px-4 text-right font-mono font-semibold text-neutral-900 tabular-nums">
        {formatCurrency(Number(order.total_amount) || 0)}
      </td>
      <td className="py-3 px-4 text-center">
        <span
          className={`inline-block uppercase font-mono text-[10px] font-medium px-2 py-0.5 rounded ${order.payment_method === "online"
            ? "text-blue-600 bg-blue-50"
            : "text-emerald-600 bg-emerald-50"
            }`}
        >
          {order.payment_method}
        </span>
      </td>
      <td className="py-3 px-4 text-center">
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
      </td>
    </tr>
  );
}
