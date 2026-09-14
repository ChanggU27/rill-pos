import type { PosMetrics } from "@/lib/definitions";

interface PosTickerProps {
  metrics: PosMetrics;
}

export default function PosTicker({ metrics }: PosTickerProps) {
  const totalRefills = metrics.totalRoundRefills + metrics.totalSlimRefills;

  return (
    <div className="rounded-lg border border-neutral-300 bg-white p-3.5 px-5 flex items-center justify-between gap-4 pb-5">
      {/* left - todays sales */}
      <div className="flex items-center gap-2 divide-x divide-neutral-200">
        <div className="pr-2">
          <span className="text-[14px] font-medium block">Today's Sales</span>

          <div className="flex items-baseline gap-2 mt-0.5">
            <span className="text-xl font-semibold tracking-tight">
              ₱{metrics.totalPaidRevenue.toLocaleString()}
            </span>

            <span className="text-sm font-normal">
              Cash ₱{metrics.cashRevenue.toLocaleString()} | Online ₱
              {metrics.gcashRevenue.toLocaleString()}
            </span>
          </div>
        </div>

        {/* center - refilled today */}
        <div className="pl-2 pr-2">
          <span className="text-[14px] font-medium block">Refilled Today</span>
          <div className="flex items-baseline gap-2 mt-0.5">
            <span className="text-xl font-semibold tracking-tight">
              {totalRefills}{" "}
              <span className="text-sm font-normal">Containers -</span>
            </span>
            <span className="text-sm font-normal">
              {metrics.totalRoundRefills} Round | {metrics.totalSlimRefills}{" "}
              Slim
            </span>
          </div>
        </div>

        {/* right - pending orders */}
        <div className="pl-2 pr-2">
          <span className="text-[14px] font-medium block">Pending Orders</span>

          <div className="flex items-baseline gap-2 mt-0.5">
            <span className="text-xl font-semibold tracking-tight">
              {metrics.numberOfPendingOrders}{" "}
              <span className="text-sm font-normal">in queue</span>
            </span>
            <span className="text-[11px] text-amber-800 bg-amber-50 border border-amber-400 px-1.5 py-0.5 rounded">
              Dispatching
            </span>
          </div>
        </div>

        <div className="pl-2">
          <span className="text-[14px] font-medium block">Unpaid</span>
          <div className="flex items-baseline gap-2 mt-0.5">
            <span className="text-xl font-semibold tracking-tight">
              ₱{metrics.unpaidReceivables.toLocaleString()}
            </span>
            <span className="text-sm font-normal">Receivables</span>
          </div>
        </div>
      </div>

      <button
        type="button"
        className="bg-neutral-900 hover:bg-neutral-600 text-white text-xs font-semibold px-4 py-2 rounded-lg transition-colors cursor-pointer"
      >
        + New Order
      </button>
    </div>
  );
}
