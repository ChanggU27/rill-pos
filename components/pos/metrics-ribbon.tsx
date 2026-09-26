import type { DailyRevenueStat, PosMetrics } from "@/lib/definitions";
import RevenueSparkline from "./shared/revenue-sparkline";

import { BanknotesIcon } from "@heroicons/react/24/outline";

import { Droplets, ClipboardClock, CircleAlert, Cylinder } from "lucide-react";

interface PosTickerProps {
  metrics: PosMetrics;
  weeklyRevenue: DailyRevenueStat[];
}

export default function PosTicker({ metrics, weeklyRevenue }: PosTickerProps) {
  const totalRefills = metrics.totalRoundRefills + metrics.totalSlimRefills;
  const totalGallons = totalRefills * 5;

  return (
    <div className="rounded-lg border border-neutral-200 bg-white shadow-xs overflow-hidden">
      <div className="grid grid-cols-2 md:grid-cols-5 divide-y md:divide-y-0 md:divide-x divide-neutral-100">
        {/* 1. Today's Revenue */}
        <div className="px-3.5 py-2 sm:px-4 sm:py-2.5 flex flex-row items-center justify-between col-span-2 md:col-span-1">
          <div className="flex flex-col justify-between min-w-0">
            <div className="flex items-center gap-1.5">
              <BanknotesIcon className="w-3.5 h-3.5 text-green-700" />
              <span className="text-[11px] font-semibold uppercase tracking-wider text-neutral-800">
                Today&apos;s Revenue
              </span>
            </div>

            <div className="text-lg sm:text-xl font-bold tracking-tight text-neutral-900 mt-0.5 tabular-nums">
              ₱{metrics.totalPaidRevenue.toLocaleString()}
            </div>
            <div className="text-xs text-neutral-500 mt-0.5">
              Cash ₱{metrics.cashRevenue.toLocaleString()} · Online ₱
              {(metrics.onlineRevenue ?? metrics.gcashRevenue).toLocaleString()}
            </div>
          </div>
          <RevenueSparkline data={weeklyRevenue} type="revenue" />
        </div>

        {/* 2. Water Dispensed (Volume) */}
        <div className="px-3.5 py-2 sm:px-4 sm:py-2.5 flex flex-row items-center justify-between">
          <div className="flex flex-col justify-between min-w-0">
            <div className="flex items-center gap-1.5">
              <Droplets className="w-3.5 h-3.5 text-blue-700" />
              <span className="text-[11px] font-semibold uppercase tracking-wider text-neutral-800">
                Water Dispensed
              </span>
            </div>
            <div className="text-lg sm:text-xl font-bold tracking-tight text-neutral-900 mt-0.5 tabular-nums">
              {totalGallons.toLocaleString()}{" "}
              <span className="text-xs font-normal text-neutral-500">gal</span>
            </div>
            <div className="text-xs text-neutral-500 mt-0.5">
              {metrics.totalRoundRefills} Round · {metrics.totalSlimRefills}{" "}
              Slim ({totalRefills} containers)
            </div>
          </div>
          <RevenueSparkline data={weeklyRevenue} type="gallons" />
        </div>

        {/* 3. Pending Queue */}
        <div className="px-3.5 py-2 sm:px-4 sm:py-2.5 flex flex-col justify-between">
          <div className="flex items-center gap-1.5">
            <ClipboardClock className="w-3.5 h-3.5 text-yellow-600" />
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
            <CircleAlert className="w-3.5 h-3.5 text-red-700" />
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
        <div className="px-3.5 py-2 sm:px-4 sm:py-2.5 flex flex-col justify-between">
          <div className="flex items-center gap-1.5">
            <Cylinder className="w-3.5 h-3.5" />
            <span className="text-[11px] font-semibold uppercase tracking-wider text-neutral-800">
              Containers Sold
            </span>
          </div>
          <div className="text-lg sm:text-xl font-bold tracking-tight text-neutral-900 mt-0.5 tabular-nums">
            {metrics.totalNewBottles}{" "}
            <span className="text-xs font-normal text-neutral-500">units</span>
          </div>
          <div className="text-xs text-neutral-500 mt-0.5">
            {metrics.totalNewRoundBottles} Round · {metrics.totalNewSlimBottles}{" "}
            Slim
          </div>
        </div>
      </div>
    </div>
  );
}
