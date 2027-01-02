import { formatCurrency } from "@/lib/utils";
import { TrendBadge } from "./trend-badge";
import type { LedgerMetrics, DateFilter } from "../orders-ledger-view";

interface MetricsBarProps {
  metrics: LedgerMetrics;
  previousMetrics: LedgerMetrics;
  dateFilter: DateFilter;
}

export function MetricsBar({
  metrics,
  previousMetrics,
  dateFilter
}: MetricsBarProps) {
  return (
    <div className="w-full">
      <div className="bg-neutral-200 rounded-lg border border-neutral-200 shadow-xs grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-px overflow-hidden">
        {/* 1. Revenue */}
        <div className="col-span-2 bg-neutral-200 grid grid-cols-2 gap-px min-w-0">
          <div className="bg-white px-2.5 py-3 lg:px-3 lg:py-3.5 flex flex-col justify-between min-w-0">
            <div className="flex items-center justify-between gap-1">
              <span className="text-[11px] font-semibold text-neutral-600 whitespace-nowrap">
                Gross Revenue
              </span>

              {dateFilter !== "all" && (
                <TrendBadge
                  current={metrics.grossRevenue}
                  previous={previousMetrics.grossRevenue}
                />
              )}
            </div>
            <div
              className="text-base sm:text-lg lg:text-xl font-bold text-neutral-900 mt-1 tabular-nums tracking-tight whitespace-nowrap"
              title={formatCurrency(metrics.grossRevenue)}
            >
              {formatCurrency(metrics.grossRevenue)}
            </div>
            <div className="flex items-center gap-1.5 mt-1 text-[11px] text-neutral-500 truncate">
              <span><strong>{metrics.walkInOrdersCount}</strong> Walk-in</span>
              <span>·</span>
              <span><strong>{metrics.deliveryOrdersCount}</strong> Delivery</span>
            </div>
          </div>

          {/* Cash & Online Sub-breakdown */}
          <div className="flex flex-col gap-px min-w-0">
            {/* Cash Sub-card */}
            <div className="bg-white px-2.5 py-1.5 lg:px-3 lg:py-2 flex-1 flex flex-col justify-center min-w-0">
              <div className="flex items-center justify-between gap-1">
                <span className="text-[10px] font-semibold text-neutral-600 whitespace-nowrap flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" />
                  Cash
                </span>
                {dateFilter !== "all" && (
                  <TrendBadge
                    current={metrics.cashCollected}
                    previous={previousMetrics.cashCollected}
                  />
                )}
              </div>
              <div className="flex items-baseline justify-between gap-1 mt-0.5">
                <span
                  className="text-xs sm:text-sm font-bold text-neutral-900 tabular-nums tracking-tight whitespace-nowrap"
                  title={formatCurrency(metrics.cashCollected)}
                >
                  {formatCurrency(metrics.cashCollected)}
                </span>
                <span className="text-[10px] text-neutral-400 truncate">
                  {metrics.cashOrdersCount.toLocaleString()} orders
                </span>
              </div>
            </div>

            {/* Online Sub-card */}
            <div className="bg-white px-2.5 py-1.5 lg:px-3 lg:py-2 flex-1 flex flex-col justify-center min-w-0">
              <div className="flex items-center justify-between gap-1">
                <span className="text-[10px] font-semibold text-neutral-600 whitespace-nowrap flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-blue-500 shrink-0" />
                  Online
                </span>
                {dateFilter !== "all" && (
                  <TrendBadge
                    current={metrics.onlineCollected}
                    previous={previousMetrics.onlineCollected}
                  />
                )}
              </div>
              <div className="flex items-baseline justify-between gap-1 mt-0.5">
                <span
                  className="text-xs sm:text-sm font-bold text-neutral-900 tabular-nums tracking-tight whitespace-nowrap"
                  title={formatCurrency(metrics.onlineCollected)}
                >
                  {formatCurrency(metrics.onlineCollected)}
                </span>
                <span className="text-[10px] text-neutral-400 truncate">
                  {metrics.onlineOrdersCount.toLocaleString()} orders
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* 2. Receivables */}
        <div className="bg-white px-2 py-3 lg:px-2.5 lg:py-3.5 flex flex-col justify-between min-w-0">
          <div className="flex items-center justify-between gap-1">
            <span className="text-[11px] font-semibold text-neutral-600 whitespace-nowrap">
              Receivables
            </span>
            {dateFilter !== "all" && (
              <TrendBadge
                current={metrics.unpaidReceivables}
                previous={previousMetrics.unpaidReceivables}
                invert={true}
              />
            )}
          </div>
          <div
            className="text-base sm:text-lg lg:text-xl font-bold text-neutral-900 mt-1 tabular-nums tracking-tight whitespace-nowrap"
            title={formatCurrency(metrics.unpaidReceivables)}
          >
            {formatCurrency(metrics.unpaidReceivables)}
          </div>
          <p className="text-[11px] text-neutral-500 mt-1 truncate">
            {metrics.unpaidReceivables > 0
              ? "Pending collection"
              : "Zero balance"}
          </p>
        </div>

        {/* 3. Refills Volume */}
        <div className="bg-white px-2 py-3 lg:px-2.5 lg:py-3.5 flex flex-col justify-between min-w-0">
          <div className="flex items-center justify-between gap-1">
            <span className="text-[11px] font-semibold text-neutral-600 whitespace-nowrap">
              Refills Volume
            </span>
            {dateFilter !== "all" && (
              <TrendBadge
                current={metrics.totalGallons}
                previous={previousMetrics.totalGallons}
              />
            )}
          </div>
          <div className="text-base sm:text-lg lg:text-xl font-bold text-neutral-900 mt-1 tabular-nums tracking-tight whitespace-nowrap">
            {metrics.totalGallons.toLocaleString(undefined, {
              maximumFractionDigits: 1
            })}{" "}
            <span className="text-xs font-normal text-neutral-500">gal</span>
          </div>
          <div
            className="flex items-center gap-1.5 mt-1 text-[11px] text-neutral-600 truncate"
            title={`${metrics.slimRefills} Slim · ${metrics.roundRefills} Round${metrics.totalBottlesSold > 0 ? ` · ${metrics.totalBottlesSold} Bottled` : ""}`}
          >
            <span>
              <strong className="text-neutral-900 font-semibold">
                {metrics.slimRefills.toLocaleString()}
              </strong>{" "}
              Slim
            </span>
            <span className="text-neutral-300">•</span>
            <span>
              <strong className="text-neutral-900 font-semibold">
                {metrics.roundRefills.toLocaleString()}
              </strong>{" "}
              Rnd
            </span>
            {metrics.totalBottlesSold > 0 && (
              <>
                <span className="text-neutral-300">•</span>
                <span>
                  <strong className="text-neutral-900 font-semibold">
                    {metrics.totalBottlesSold.toLocaleString()}
                  </strong>{" "}
                  Btl
                </span>
              </>
            )}
          </div>
        </div>

        {/* 4. Containers Sold */}
        <div className="bg-white px-2 py-3 lg:px-2.5 lg:py-3.5 flex flex-col justify-between min-w-0">
          <div className="flex items-center justify-between gap-1">
            <span className="text-[11px] font-semibold text-neutral-600 whitespace-nowrap">
              Containers Sold
            </span>
            {dateFilter !== "all" && (
              <TrendBadge
                current={metrics.newSlimSold + metrics.newRoundSold}
                previous={
                  previousMetrics.newSlimSold + previousMetrics.newRoundSold
                }
              />
            )}
          </div>
          <div className="text-base sm:text-lg lg:text-xl font-bold text-neutral-900 mt-1 tabular-nums tracking-tight whitespace-nowrap">
            {(metrics.newSlimSold + metrics.newRoundSold).toLocaleString()}{" "}
            <span className="text-xs font-normal text-neutral-500">units</span>
          </div>
          <div className="flex items-center gap-1.5 mt-1 text-[11px] text-neutral-600 truncate">
            <span>
              <strong className="text-neutral-900 font-semibold">
                {metrics.newSlimSold.toLocaleString()}
              </strong>{" "}
              Slim
            </span>
            <span className="text-neutral-300">•</span>
            <span>
              <strong className="text-neutral-900 font-semibold">
                {metrics.newRoundSold.toLocaleString()}
              </strong>{" "}
              Rnd
            </span>
          </div>
        </div>

        {/* 5. Bottles Sold */}
        <div className="bg-white px-2 py-3 lg:px-2.5 lg:py-3.5 flex flex-col justify-between min-w-0">
          <div className="flex items-center justify-between gap-1">
            <span className="text-[11px] font-semibold text-neutral-600 whitespace-nowrap">
              Bottles Sold
            </span>
            {dateFilter !== "all" && (
              <TrendBadge
                current={metrics.totalBottlesSold}
                previous={previousMetrics.totalBottlesSold}
              />
            )}
          </div>
          <div className="text-base sm:text-lg lg:text-xl font-bold text-neutral-900 mt-1 tabular-nums tracking-tight whitespace-nowrap">
            {metrics.totalBottlesSold.toLocaleString()}{" "}
            <span className="text-xs font-normal text-neutral-500">
              bottles
            </span>
          </div>
          <div className="flex items-center gap-1.5 mt-1 text-[11px] text-neutral-600 truncate">
            <span>
              <strong className="text-neutral-900 font-semibold">
                {metrics.bottled500mlSold.toLocaleString()}
              </strong>{" "}
              500ml
            </span>
            <span className="text-neutral-300">•</span>
            <span>
              <strong className="text-neutral-900 font-semibold">
                {metrics.bottled1LSold.toLocaleString()}
              </strong>{" "}
              1L
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
