"use client";
import dynamic from "next/dynamic";
import type { DateFilter, LedgerMetrics } from "./orders-ledger-view";
import { TrendBadge } from "./ledger/trend-badge";

const Chart = dynamic(() => import("react-apexcharts"), { ssr: false });

interface ContainerPieProps {
  metrics: LedgerMetrics;
  dateFilter: DateFilter
}

export default function ContainerPie({ metrics, dateFilter }: ContainerPieProps) {
  const totalRefills = metrics.slimRefills + metrics.roundRefills;

  return (
    <div className="bg-white p-5 rounded-lg border border-neutral-200 shadow-xs flex flex-col justify-between">
      {/* Right: Container Distribution Donut (Slim vs Round) */}
      <div className="flex items-center justify-between pb-3 border-b border-neutral-100">
        <div className="flex flex-col">
          <div className="flex gap-2 items-center">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-neutral-900">
              Container Breakdown
            </h2>
            {dateFilter !== "all" && (
              <TrendBadge
                current={metrics.slimRefills}
                previous={metrics.roundRefills}
              />
            )}
          </div>
          <p className="text-[11px] text-neutral-500 mt-0.5">
            Slim faucet vs Round dispenser volume
          </p>
        </div>

        <span className="text-[10px] font-mono font-medium text-neutral-600 bg-neutral-100 px-2 py-0.5 rounded">
          Distribution
        </span>
      </div>

      <div className="py-2 flex items-center justify-center h-[180px]">
        {totalRefills > 0 ? (
          <Chart
            type="donut"
            height="100%"
            series={[metrics.slimRefills, metrics.roundRefills]}
            options={{
              chart: { fontFamily: "inherit" },
              labels: ["Slim Containers", "Round Containers"],
              colors: ["#5B85AA", "#414770"],
              dataLabels: { enabled: false },
              legend: {
                position: "bottom",
                fontSize: "12px",
                formatter: (
                  seriesName: string,
                  opts?: {
                    w: { globals: { seriesTotals: number[] } };
                    seriesIndex: number;
                  }
                ) => {
                  const total =
                    opts?.w.globals.seriesTotals[opts.seriesIndex] ?? 0;
                  return `${seriesName}: ${total.toLocaleString()}`;
                }
              },
              tooltip: {
                theme: "dark",
                y: {
                  formatter: (val: number) => `${val.toLocaleString()} units`
                }
              }
            }}
          />
        ) : (
          <div className="text-xs text-neutral-400 text-center py-8">
            No refill volume recorded for this period
          </div>
        )}
      </div>

      <div className="pt-3 border-t border-neutral-100 flex items-center justify-between text-xs text-neutral-600">
        <span>Total Units Refilled</span>
        <span className="font-semibold text-neutral-900 font-mono">
          {totalRefills.toLocaleString()} containers
        </span>
      </div>
    </div>
  );
}
