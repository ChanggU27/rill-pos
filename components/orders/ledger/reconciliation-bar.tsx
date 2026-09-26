import { formatCurrency } from "@/lib/utils";
import { TrendBadge } from "./trend-badge";
import type {
  LedgerMetrics,
  DateFilter,
} from "@/components/orders/orders-ledger-view";

interface ReconciliationBarProps {
  metrics: LedgerMetrics;
  previousMetrics: LedgerMetrics;
  dateFilter: DateFilter;
}

export function ReconciliationBar({
  metrics,
  previousMetrics,
  dateFilter,
}: ReconciliationBarProps) {
  return (
    <div className="bg-neutral-200 rounded-lg border border-neutral-200 shadow-xs grid grid-cols-2 lg:grid-cols-6 gap-px overflow-hidden">
      {/* Metric 1: Gross Sales */}
      <div className="bg-white p-3 sm:p-4 lg:p-5 flex flex-col justify-between">
        <div className="flex items-center justify-between gap-1">
          <span className="text-[10px] sm:text-[11px] font-semibold uppercase tracking-wider text-neutral-500 truncate">
            Gross Revenue
          </span>
          {dateFilter !== "all" && (
            <TrendBadge
              current={metrics.grossRevenue}
              previous={previousMetrics.grossRevenue}
            />
          )}
        </div>
        <div className="text-base sm:text-xl lg:text-2xl font-bold text-neutral-900 mt-1 tabular-nums truncate">
          {formatCurrency(metrics.grossRevenue)}
        </div>
        <p className="text-[11px] sm:text-xs text-neutral-500 mt-1 truncate">
          {metrics.ordersCount} total orders
        </p>
      </div>

      {/* Metric 2: Cash */}
      <div className="bg-white p-3 sm:p-4 lg:p-5 flex flex-col justify-between">
        <div className="flex items-center justify-between gap-1">
          <span className="text-[10px] sm:text-[11px] font-semibold uppercase tracking-wider text-neutral-500 truncate">
            Cash
          </span>
          {dateFilter !== "all" && (
            <TrendBadge
              current={metrics.cashCollected}
              previous={previousMetrics.cashCollected}
            />
          )}
        </div>
        <div className="text-base sm:text-xl lg:text-2xl font-bold text-neutral-900 mt-1 tabular-nums truncate">
          {formatCurrency(metrics.cashCollected)}
        </div>
        <p className="text-[11px] sm:text-xs text-neutral-500 mt-1 flex items-center gap-1 truncate">
          <span>Physical cash</span>
          <span className="text-neutral-300">•</span>
          <span>{metrics.cashOrdersCount} orders</span>
        </p>
      </div>

      {/* Metric 3: Online & GCash */}
      <div className="bg-white p-3 sm:p-4 lg:p-5 flex flex-col justify-between">
        <div className="flex items-center justify-between gap-1">
          <span className="text-[10px] sm:text-[11px] font-semibold uppercase tracking-wider text-neutral-500 truncate">
            Online
          </span>
          {dateFilter !== "all" && (
            <TrendBadge
              current={metrics.onlineCollected}
              previous={previousMetrics.onlineCollected}
            />
          )}
        </div>
        <div className="text-base sm:text-xl lg:text-2xl font-bold text-neutral-900 mt-1 tabular-nums truncate">
          {formatCurrency(metrics.onlineCollected)}
        </div>
        <p className="text-[11px] sm:text-xs text-neutral-500 mt-1 flex items-center gap-1 truncate">
          <span>Transfers</span>
          <span className="text-neutral-300">•</span>
          <span>{metrics.onlineOrdersCount} orders</span>
        </p>
      </div>

      {/* Metric 4: Unpaid Receivables */}
      <div className="bg-white p-3 sm:p-4 lg:p-5 flex flex-col justify-between">
        <div className="flex items-center justify-between gap-1">
          <span className="text-[10px] sm:text-[11px] font-semibold uppercase tracking-wider text-neutral-500 truncate">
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
        <div className="text-base sm:text-xl lg:text-2xl font-bold text-neutral-900 mt-1 tabular-nums truncate">
          {formatCurrency(metrics.unpaidReceivables)}
        </div>
        <p className="text-[11px] sm:text-xs text-neutral-500 mt-1 truncate">
          {metrics.unpaidReceivables > 0
            ? "Pending collection"
            : "Zero balance"}
        </p>
      </div>

      {/* Metric 5: Dispensed Volume */}
      <div className="bg-white p-3 sm:p-4 lg:p-5 flex flex-col justify-between">
        <div className="flex items-center justify-between gap-1">
          <span className="text-[10px] sm:text-[11px] font-semibold uppercase tracking-wider text-neutral-500 truncate">
            Refills Volume
          </span>
          {dateFilter !== "all" && (
            <TrendBadge
              current={metrics.totalGallons}
              previous={previousMetrics.totalGallons}
            />
          )}
        </div>
        <div className="text-base sm:text-xl lg:text-2xl font-bold text-neutral-900 mt-1 tabular-nums truncate">
          {metrics.totalGallons.toLocaleString()}{" "}
          <span className="text-xs font-normal text-neutral-500">gal</span>
        </div>
        <div className="flex items-center gap-1.5 mt-1 text-[11px] sm:text-xs text-neutral-600 truncate">
          <span>
            <strong className="text-neutral-900 font-semibold">
              {metrics.slimRefills}
            </strong>{" "}
            Slim
          </span>
          <span className="text-neutral-300">•</span>
          <span>
            <strong className="text-neutral-900 font-semibold">
              {metrics.roundRefills}
            </strong>{" "}
            Rnd
          </span>
        </div>
      </div>

      {/* Metric 6: Containers Sold */}
      <div className="bg-white p-3 sm:p-4 lg:p-5 flex flex-col justify-between">
        <div className="flex items-center justify-between gap-1">
          <span className="text-[10px] sm:text-[11px] font-semibold uppercase tracking-wider text-neutral-500 truncate">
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
        <div className="text-base sm:text-xl lg:text-2xl font-bold text-neutral-900 mt-1 tabular-nums truncate">
          {(metrics.newSlimSold + metrics.newRoundSold).toLocaleString()}{" "}
          <span className="text-xs font-normal text-neutral-500">units</span>
        </div>
        <div className="flex items-center gap-1.5 mt-1 text-[11px] sm:text-xs text-neutral-600 truncate">
          <span>
            <strong className="text-neutral-900 font-semibold">
              {metrics.newSlimSold}
            </strong>{" "}
            Slim
          </span>
          <span className="text-neutral-300">•</span>
          <span>
            <strong className="text-neutral-900 font-semibold">
              {metrics.newRoundSold}
            </strong>{" "}
            Rnd
          </span>
        </div>
      </div>
    </div>
  );
}
