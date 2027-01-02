import type { Order } from "@/lib/definitions";
import { formatCurrency, formatDateTime } from "@/lib/utils";
import { markOrderPaid } from "@/lib/actions";
import { XMarkIcon } from "@heroicons/react/24/outline";

interface OrderQueueCardProps {
  order: Order;
  onSelect: (order: Order) => void;
  onCancel: (order: Order) => void;
  onUndo: (order: Order) => void;
}

export function OrderQueueCard({
  order,
  onSelect,
  onCancel,
  onUndo
}: OrderQueueCardProps) {
  const isUnpaid = order.payment_status === "unpaid";

  const handleRemitCash = async (e: React.MouseEvent) => {
    e.stopPropagation();
    await markOrderPaid(order.id, "cash");
  };

  const handleRemitOnline = async (e: React.MouseEvent) => {
    e.stopPropagation();
    await markOrderPaid(order.id, "online");
  };

  return (
    <div
      onClick={() => onSelect(order)}
      className="relative p-3.5 pr-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 hover:bg-neutral-50 transition-colors cursor-pointer"
    >
      {/* Top-right Cancel "X" button */}
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onCancel(order);
        }}
        title="Cancel order"
        className="absolute top-2.5 right-2.5 text-neutral-400 hover:text-neutral-700 hover:bg-neutral-200/60 rounded p-0.5 transition-colors cursor-pointer"
      >
        <XMarkIcon className="h-3.5 w-3.5" />
      </button>

      {/* Left: Customer Info & Line Item Badges */}
      <div className="min-w-0 flex-1 flex flex-wrap items-center gap-x-4 gap-y-2">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-sm truncate block text-neutral-900">
              {order.customer_name || "Walk-in Customer"}
            </span>
            <span className="px-1.5 py-0.5 rounded text-[10px] font-semibold uppercase border border-neutral-200 bg-neutral-100 text-neutral-700">
              {order.order_type === "walk_in" ? "Walk-in" : "Delivery"}
            </span>
          </div>

          <div className="text-xs text-neutral-500 mt-0.5 flex items-center gap-1.5 whitespace-nowrap font-mono">
            <span>{formatDateTime(order.created_at)}</span>
            {order.customer_phone && (
              <>
                <span>·</span>
                <span>{order.customer_phone}</span>
              </>
            )}
            {order.customer_address && (
              <>
                <span>·</span>
                <span className="truncate max-w-[140px] sm:max-w-[180px] font-sans">
                  {order.customer_address}
                </span>
              </>
            )}
          </div>
        </div>

        {/* Containers breakdown */}
        <div className="flex items-center gap-1.5 text-xs flex-wrap">
          {order.round_refill_qty > 0 && (
            <span className="border border-sky-200 bg-sky-50 text-sky-800 px-2 py-0.5 rounded text-[11px] whitespace-nowrap shadow-2xs font-medium">
              {order.round_refill_qty}x Round
            </span>
          )}
          {order.slim_refill_qty > 0 && (
            <span className="border border-sky-200 bg-sky-50 text-sky-800 px-2 py-0.5 rounded text-[11px] whitespace-nowrap shadow-2xs font-medium">
              {order.slim_refill_qty}x Slim
            </span>
          )}
          {order.new_round_qty > 0 && (
            <span className="border border-neutral-300 bg-white text-neutral-600 px-2 py-0.5 rounded text-[11px] whitespace-nowrap shadow-2xs">
              +{order.new_round_qty} New Round
            </span>
          )}
          {order.new_slim_qty > 0 && (
            <span className="border border-neutral-300 bg-white text-neutral-600 px-2 py-0.5 rounded text-[11px] whitespace-nowrap shadow-2xs">
              +{order.new_slim_qty} New Slim
            </span>
          )}
          {Boolean(order.bottled_500ml_qty && order.bottled_500ml_qty > 0) && (
            <span className="border border-neutral-300 bg-white text-neutral-600 px-2 py-0.5 rounded text-[11px] whitespace-nowrap shadow-2xs">
              {order.bottled_500ml_qty}x 500ml
            </span>
          )}
          {Boolean(order.bottled_1L_qty && order.bottled_1L_qty > 0) && (
            <span className="border border-neutral-300 bg-white text-neutral-600 px-2 py-0.5 rounded text-[11px] whitespace-nowrap shadow-2xs">
              {order.bottled_1L_qty}x 1L
            </span>
          )}
        </div>
      </div>

      {/* Right: Amount & Quick Actions */}
      <div className="shrink-0 flex items-center justify-between sm:justify-end gap-3 self-stretch sm:self-auto">
        <div className="text-right whitespace-nowrap shrink-0">
          <p className="font-semibold text-sm whitespace-nowrap text-neutral-900 tabular-nums">
            {formatCurrency(Number(order.total_amount) || 0)}
          </p>
          {isUnpaid ? (
            <span className="inline-block text-[10px] font-semibold text-amber-800 bg-amber-50 border border-amber-200 px-1.5 py-0.5 rounded whitespace-nowrap">
              Awaiting Payment
            </span>
          ) : (
            <span className="inline-block text-[11px] text-neutral-500 whitespace-nowrap capitalize">
              {order.payment_method} · Paid
            </span>
          )}
        </div>

        {isUnpaid ? (
          <div className="shrink-0 inline-flex items-center gap-1 border border-neutral-300 rounded-lg p-0.5 bg-white shadow-xs">
            <button
              type="button"
              onClick={handleRemitCash}
              title="Remit as Cash"
              className="px-2 py-1 hover:bg-neutral-100 rounded text-xs font-semibold cursor-pointer whitespace-nowrap transition-colors text-neutral-800"
            >
              + Cash
            </button>
            <span className="text-neutral-300 select-none">|</span>
            <button
              type="button"
              onClick={handleRemitOnline}
              title="Remit as Online"
              className="px-2 py-1 hover:bg-neutral-100 rounded text-xs font-semibold cursor-pointer whitespace-nowrap transition-colors text-neutral-800"
            >
              + Online
            </button>
          </div>
        ) : (
          <div className="shrink-0 inline-flex items-center gap-1.5">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onUndo(order);
              }}
              title="Revert to unpaid"
              className="text-xs text-neutral-500 hover:text-neutral-900 border border-neutral-300 hover:bg-neutral-100 px-1.5 py-0.5 rounded transition-colors cursor-pointer whitespace-nowrap shadow-2xs"
            >
              Undo
            </button>
            <span className="border border-emerald-300 bg-emerald-50 text-emerald-800 font-semibold px-2 py-0.5 rounded text-[11px] whitespace-nowrap shadow-2xs">
              Completed
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
