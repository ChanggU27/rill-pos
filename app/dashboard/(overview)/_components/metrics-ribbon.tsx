import {
  DailyRevenueStat,
  PosMetrics,
  calculateTotalGallons
} from "@/lib/definitions";
import RevenueSparkline from "./shared/revenue-sparkline";
import { BanknotesIcon } from "@heroicons/react/24/outline";
import {
  Icon,
  Droplets,
  ClipboardClock,
  CircleAlert,
  Cylinder
} from "lucide-react";
import { bottlePlastic } from "@lucide/lab";
interface PosTickerProps {
  metrics: PosMetrics;
  weeklyRevenue: DailyRevenueStat[];
}

export default function PosTicker({ metrics, weeklyRevenue }: PosTickerProps) {
  const totalRefills = metrics.totalRoundRefills + metrics.totalSlimRefills;
  const totalGallons = calculateTotalGallons({
    roundRefillQty: metrics.totalRoundRefills,
    slimRefillQty: metrics.totalSlimRefills,
    bottled500mlQty: metrics.totalBottled500ml,
    bottled1LQty: metrics.totalBottled1L
  });
  const totalBottles =
    (metrics.totalBottled500ml || 0) + (metrics.totalBottled1L || 0);

  return (
    <div className="rounded-lg border border-neutral-300 bg-white shadow-xs overflow-hidden">
      <div className="grid grid-cols-2 md:grid-cols-[1.2fr_1.35fr_0.85fr_0.85fr_0.9fr_0.9fr] divide-y md:divide-y-0 md:divide-x divide-neutral-200">
        {/* 1. Today's Revenue */}
        <div className="col-span-2 md:col-span-1 px-3.5 py-2.5 flex flex-row items-center justify-between">
          <div className="flex flex-col justify-between min-w-0 flex-1 pr-2">
            <div className="flex items-center gap-1.5">
              <BanknotesIcon className="w-3.5 h-3.5 text-green-700 shrink-0" />
              <span className="text-[11px] font-semibold uppercase tracking-wider text-neutral-800 md:truncate">
                Today&apos;s Revenue
              </span>
            </div>

            <div className="text-lg sm:text-xl font-bold tracking-tight text-neutral-900 mt-0.5 tabular-nums">
              ₱{metrics.totalPaidRevenue.toLocaleString()}
            </div>

            {/* Green (Cash) & Blue (Online) Tickers */}
            <div
              className="text-[11px] text-neutral-600 mt-0.5 flex flex-wrap md:flex-nowrap items-center gap-x-2.5 gap-y-0.5 md:gap-2.5 md:whitespace-nowrap"
              title={`Cash: ₱${metrics.cashRevenue.toLocaleString()} · Online: ₱${metrics.onlineRevenue.toLocaleString()}`}
            >
              <div className="flex items-center gap-1 font-medium" title="Cash">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" />
                <span className="text-neutral-500 font-normal md:hidden">Cash</span>
                <span className="tabular-nums">
                  ₱{metrics.cashRevenue.toLocaleString()}
                </span>
              </div>
              <div
                className="flex items-center gap-1 font-medium"
                title="Online / GCash"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-blue-500 shrink-0" />
                <span className="text-neutral-500 font-normal md:hidden">Online</span>
                <span className="tabular-nums">
                  ₱{metrics.onlineRevenue.toLocaleString()}
                </span>
              </div>
            </div>
          </div>
          <RevenueSparkline data={weeklyRevenue} type="revenue" />
        </div>

        {/* 2. Water Dispensed (Volume) */}
        <div className="col-span-2 md:col-span-1 px-3.5 py-2 sm:px-4 sm:py-2.5 flex flex-row items-center justify-between">
          <div className="flex flex-col justify-between min-w-0 flex-1 pr-2">
            <div className="flex items-center gap-1.5">
              <Droplets className="w-3.5 h-3.5 text-blue-700 shrink-0" />
              <span className="text-[11px] font-semibold uppercase tracking-wider text-neutral-800 md:truncate">
                Water Dispensed
              </span>
            </div>
            <div className="text-lg sm:text-xl font-bold tracking-tight text-neutral-900 mt-0.5 tabular-nums">
              {totalGallons.toLocaleString()}{" "}
              <span className="text-xs font-normal text-neutral-500">gal</span>
            </div>
            <div
              className="text-[11px] text-neutral-500 mt-0.5 md:truncate md:whitespace-nowrap"
              title={`${metrics.totalRoundRefills} Round · ${metrics.totalSlimRefills} Slim${totalBottles > 0 ? ` · ${totalBottles} Bottled` : ""}`}
            >
              {metrics.totalRoundRefills} Round · {metrics.totalSlimRefills}{" "}
              Slim{totalBottles > 0 && ` · ${totalBottles} Btl`}
            </div>
          </div>
          <RevenueSparkline data={weeklyRevenue} type="gallons" />
        </div>

        {/* 3. Pending Queue */}
        <div className="px-3.5 py-2 sm:px-4 sm:py-2.5 flex flex-col justify-between border-r border-neutral-200 md:border-r-0">
          <div className="flex items-center gap-1.5">
            <ClipboardClock className="w-3.5 h-3.5 text-yellow-600 shrink-0" />
            <span className="text-[11px] font-semibold uppercase tracking-wider text-neutral-800">
              Pending Queue
            </span>
          </div>
          <div className="text-lg sm:text-xl font-bold tracking-tight text-neutral-900 mt-0.5 tabular-nums">
            {metrics.numberOfPendingOrders}{" "}
            <span className="text-xs font-normal text-neutral-500">orders</span>
          </div>
          <div className="text-xs text-neutral-500 mt-0.5">
            {metrics.numberOfPendingOrders > 0
              ? "Awaiting Status"
              : "Queue clear"}
          </div>
        </div>

        {/* 4. Unpaid Receivables */}
        <div className="px-3.5 py-2 sm:px-4 sm:py-2.5 flex flex-col justify-between">
          <div className="flex items-center gap-1.5">
            <CircleAlert className="w-3.5 h-3.5 text-red-700 shrink-0" />
            <span className="text-[11px] font-semibold uppercase tracking-wider text-neutral-800">
              Unpaid
            </span>
          </div>
          <div className="text-lg sm:text-xl font-bold tracking-tight text-neutral-900 mt-0.5 tabular-nums">
            ₱{metrics.unpaidReceivables.toLocaleString()}
          </div>
          <div className="text-xs text-neutral-500 mt-0.5">
            Receivables to collect
          </div>
        </div>

        {/* 5. Merchandise / Bottles Sold */}
        <div className="px-3.5 py-2 sm:px-4 sm:py-2.5 flex flex-col justify-between border-r border-neutral-200 md:border-r-0">
          <div className="flex items-center gap-1.5">
            <Cylinder className="w-3.5 h-3.5 shrink-0" />
            <span className="text-[11px] font-semibold uppercase tracking-wider text-neutral-800">
              Containers Sold
            </span>
          </div>
          <div className="text-lg sm:text-xl font-bold tracking-tight text-neutral-900 mt-0.5 tabular-nums">
            {metrics.totalNewContainers}{" "}
            <span className="text-xs font-normal text-neutral-500">units</span>
          </div>
          <div className="text-xs text-neutral-500 mt-0.5">
            {metrics.totalNewRoundContainers} Round ·{" "}
            {metrics.totalNewSlimContainers} Slim
          </div>
        </div>

        {/* 6. Bottles Sold */}
        <div className="px-3.5 py-2.5 flex flex-col justify-between min-w-0">
          <div className="flex items-center gap-1.5">
            <Icon
              iconNode={bottlePlastic}
              size={32}
              className="w-3.5 h-3.5 text-sky-800 shrink-0"
            />
            <span className="text-[11px] font-semibold uppercase tracking-wider text-neutral-800">
              Bottles Sold
            </span>
          </div>
          <div className="text-lg sm:text-xl font-bold tracking-tight text-neutral-900 mt-0.5 tabular-nums">
            {totalBottles}{" "}
            <span className="text-xs font-normal text-neutral-500">
              bottles
            </span>
          </div>
          <div className="text-[11px] text-neutral-500 mt-0.5">
            {metrics.totalBottled500ml || 0} / 500ml ·{" "}
            {metrics.totalBottled1L || 0} / 1L
          </div>
        </div>
      </div>
    </div>
  );
}
