"use client";

import { useMemo } from "react";
import dynamic from "next/dynamic";
import type { Order } from "@/lib/definitions";
import type { DateFilter, LedgerMetrics } from "./orders-ledger-view";
import type { DateRange } from "react-day-picker";
import { TrendBadge } from "./ledger/trend-badge";

// Safe dynamic import to prevent SSR hydration crashes with ApexCharts
const Chart = dynamic(() => import("react-apexcharts"), { ssr: false });

interface WaterDispensedChartProps {
  orders: Order[];
  dateFilter: DateFilter;
  customRange?: DateRange;
  metrics: LedgerMetrics;
  previousMetrics: LedgerMetrics;
}

export default function WaterDispensedChart({
  orders,
  dateFilter,
  customRange,
  metrics,
  previousMetrics
}: WaterDispensedChartProps) {
  // 1. Calculate gallons dispensed by a single order
  const getOrderGallons = (order: Order): number => {
    if (order.status === "cancelled") return 0;
    const roundRefill = Number(order.round_refill_qty) || 0;
    const slimRefill = Number(order.slim_refill_qty) || 0;
    const bottled500ml = Number(order.bottled_500ml_qty) || 0;
    const bottled1L = Number(order.bottled_1L_qty) || 0;
    const bottleGallons = (bottled500ml * 0.5 + bottled1L * 1.0) / 3.78541;
    return (roundRefill + slimRefill) * 5 + bottleGallons;
  };

  // 2. Aggregate timeline buckets based on the active date filter
  const chartData = useMemo(() => {
    const toISODate = (d: Date) => d.toISOString().split("T")[0];
    const now = new Date();

    // Today / Yesterday: 2-hour time buckets
    if (dateFilter === "today" || dateFilter === "yesterday") {
      const isToday = dateFilter === "today";
      const targetDate = new Date(now);
      if (!isToday) targetDate.setDate(now.getDate() - 1);
      const targetDateStr = toISODate(targetDate);

      const slots = [
        { label: "8 AM", hour: 8, volume: 0 },
        { label: "10 AM", hour: 10, volume: 0 },
        { label: "12 PM", hour: 12, volume: 0 },
        { label: "2 PM", hour: 14, volume: 0 },
        { label: "4 PM", hour: 16, volume: 0 },
        { label: "6 PM", hour: 18, volume: 0 },
        { label: "8 PM", hour: 20, volume: 0 }
      ];

      orders.forEach((order) => {
        if (order.status === "cancelled") return;
        const orderDate = new Date(order.created_at);
        if (toISODate(orderDate) !== targetDateStr) return;
        const orderHour = orderDate.getHours();
        let targetSlot = slots[0];
        for (const slot of slots) {
          if (orderHour >= slot.hour - 1) targetSlot = slot;
        }
        targetSlot.volume += getOrderGallons(order);
      });

      return {
        badge: "Hourly Volume",
        categories: slots.map((s) => s.label),
        series: [
          {
            name: "Gallons",
            data: slots.map((s) => Math.round(s.volume * 10) / 10)
          }
        ],
        peakSlot: slots.reduce(
          (max, cur) => (cur.volume > max.volume ? cur : max),
          slots[0]
        )
      };
    }

    // This Year: 12 months
    if (dateFilter === "thisYear") {
      const months = Array.from({ length: 12 }, (_, i) => {
        const d = new Date(now.getFullYear(), i, 1);
        const label = new Intl.DateTimeFormat("en-PH", {
          month: "short"
        }).format(d);
        return { label, monthIndex: i, volume: 0 };
      });

      orders.forEach((order) => {
        if (order.status === "cancelled") return;
        const d = new Date(order.created_at);
        if (d.getFullYear() === now.getFullYear()) {
          const match = months[d.getMonth()];
          if (match) match.volume += getOrderGallons(order);
        }
      });

      return {
        badge: "Monthly Volume",
        categories: months.map((m) => m.label),
        series: [
          {
            name: "Gallons",
            data: months.map((m) => Math.round(m.volume * 10) / 10)
          }
        ],
        peakSlot: months.reduce(
          (max, cur) => (cur.volume > max.volume ? cur : max),
          months[0]
        )
      };
    }

    if (dateFilter === "all") {
      let earliestDate = new Date();
      if (orders.length > 0) {
        const timestamps = orders.map((o) => new Date(o.created_at).getTime());
        earliestDate = new Date(Math.min(...timestamps));
      }

      const months: { label: string; yearMonth: string; volume: number }[] = [];
      const iterDate = new Date(
        earliestDate.getFullYear(),
        earliestDate.getMonth(),
        1
      );
      const endDate = new Date(now.getFullYear(), now.getMonth(), 1);

      while (iterDate <= endDate) {
        const yearMonth = `${iterDate.getFullYear()}-${String(iterDate.getMonth() + 1).padStart(2, "0")}`;
        const label = new Intl.DateTimeFormat("en-PH", {
          month: "short",
          year: "numeric"
        }).format(iterDate);
        months.push({ label, yearMonth, volume: 0 });
        iterDate.setMonth(iterDate.getMonth() + 1);
      }

      orders.forEach((order) => {
        if (order.status === "cancelled") return;
        const d = new Date(order.created_at);
        const yearMonth = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
        const match = months.find((m) => m.yearMonth === yearMonth);
        if (match) match.volume += getOrderGallons(order);
      });

      return {
        badge: "All-Time Monthly",
        categories: months.map((m) => m.label),
        series: [
          {
            name: "Gallons",
            data: months.map((m) => Math.round(m.volume * 10) / 10)
          }
        ],
        peakSlot: months.reduce(
          (max, cur) => (cur.volume > (max?.volume ?? 0) ? cur : max),
          months[0] ?? { label: "N/A", volume: 0 }
        )
      };
    }

    if (dateFilter === "custom") {
      let earliestDate = new Date();
      let latestDate = new Date();

      if (customRange?.from) {
        earliestDate = new Date(customRange.from);
        latestDate = new Date(customRange.to || customRange.from);
      } else if (orders.length > 0) {
        let minTime = Infinity;
        let maxTime = -Infinity;
        for (let i = 0; i < orders.length; i++) {
          const t = new Date(orders[i].created_at).getTime();
          if (t < minTime) minTime = t;
          if (t > maxTime) maxTime = t;
        }
        earliestDate = minTime === Infinity ? new Date() : new Date(minTime);
        latestDate = maxTime === -Infinity ? new Date() : new Date(maxTime);
      }

      const isSingleDay =
        earliestDate.toDateString() === latestDate.toDateString();

      if (isSingleDay) {
        const targetDateStr = toISODate(earliestDate);
        const slots = [
          { label: "8 AM", hour: 8, volume: 0 },
          { label: "10 AM", hour: 10, volume: 0 },
          { label: "12 PM", hour: 12, volume: 0 },
          { label: "2 PM", hour: 14, volume: 0 },
          { label: "4 PM", hour: 16, volume: 0 },
          { label: "6 PM", hour: 18, volume: 0 },
          { label: "8 PM", hour: 20, volume: 0 }
        ];

        orders.forEach((order) => {
          if (order.status === "cancelled") return;
          const orderDate = new Date(order.created_at);
          if (toISODate(orderDate) !== targetDateStr) return;

          const orderHour = orderDate.getHours();
          let targetSlot = slots[0];
          for (const slot of slots) {
            if (orderHour >= slot.hour - 1) targetSlot = slot;
          }
          targetSlot.volume += getOrderGallons(order);
        });

        return {
          badge: "Hourly Volume",
          categories: slots.map((s) => s.label),
          series: [
            {
              name: "Gallons",
              data: slots.map((s) => Math.round(s.volume * 10) / 10)
            }
          ],
          peakSlot: slots.reduce(
            (max, cur) => (cur.volume > max.volume ? cur : max),
            slots[0]
          )
        };
      }

      const diffDays = Math.ceil(
        (latestDate.getTime() - earliestDate.getTime()) / (1000 * 60 * 60 * 24)
      );
      const useMonths = diffDays > 60;

      const buckets: { label: string; key: string; volume: number }[] = [];
      const iterDate = new Date(earliestDate);

      if (useMonths) {
        iterDate.setDate(1);
        const endMonth = new Date(
          latestDate.getFullYear(),
          latestDate.getMonth(),
          1
        );
        while (iterDate <= endMonth) {
          const key = `${iterDate.getFullYear()}-${String(iterDate.getMonth() + 1).padStart(2, "0")}`;
          const label = new Intl.DateTimeFormat("en-PH", {
            month: "short",
            year: "numeric"
          }).format(iterDate);
          buckets.push({ label, key, volume: 0 });
          iterDate.setMonth(iterDate.getMonth() + 1);
        }
      } else {
        iterDate.setHours(0, 0, 0, 0);
        const endDate = new Date(latestDate);
        endDate.setHours(0, 0, 0, 0);
        while (iterDate <= endDate) {
          const key = toISODate(iterDate);
          const label = new Intl.DateTimeFormat("en-PH", {
            month: "short",
            day: "numeric"
          }).format(iterDate);
          buckets.push({ label, key, volume: 0 });
          iterDate.setDate(iterDate.getDate() + 1);
        }
      }

      const bucketMap = new Map(buckets.map((b) => [b.key, b]));

      orders.forEach((order) => {
        if (order.status === "cancelled") return;
        const d = new Date(order.created_at);
        const key = useMonths
          ? `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`
          : toISODate(d);

        const match = bucketMap.get(key);
        if (match) match.volume += getOrderGallons(order);
      });

      return {
        badge: useMonths ? "Monthly Volume" : "Daily Volume",
        categories: buckets.map((b) => b.label),
        series: [
          {
            name: "Gallons",
            data: buckets.map((b) => Math.round(b.volume * 10) / 10)
          }
        ],
        peakSlot: buckets.reduce(
          (max, cur) => (cur.volume > (max?.volume ?? 0) ? cur : max),
          buckets[0] ?? { label: "N/A", volume: 0 }
        )
      };
    }

    // Default: 7 or 30 days daily intervals
    const dayCount = dateFilter === "30days" ? 30 : 7;
    const days: { label: string; dateStr: string; volume: number }[] = [];

    for (let i = dayCount - 1; i >= 0; i--) {
      const curDate = new Date(now);
      curDate.setDate(now.getDate() - i);
      const label = new Intl.DateTimeFormat("en-PH", {
        month: "numeric",
        day: "numeric"
      }).format(curDate);

      days.push({ label, dateStr: toISODate(curDate), volume: 0 });
    }

    const dayMap = new Map(days.map((d) => [d.dateStr, d]));

    orders.forEach((order) => {
      if (order.status === "cancelled") return;
      const orderDateStr = toISODate(new Date(order.created_at));
      const match = dayMap.get(orderDateStr);
      if (match) match.volume += getOrderGallons(order);
    });

    return {
      badge: dateFilter === "30days" ? "30-Day Daily" : "7-Day Daily",
      categories: days.map((d) => d.label),
      series: [
        {
          name: "Gallons",
          data: days.map((d) => Math.round(d.volume * 10) / 10)
        }
      ],
      peakSlot: days.reduce(
        (max, cur) => (cur.volume > max.volume ? cur : max),
        days[0]
      )
    };
  }, [orders, dateFilter, customRange]);

  // Volume metrics & distribution calculations
  const totalGallons = metrics.totalGallons;
  const totalLiters = Math.round(totalGallons * 3.78541 * 10) / 10;

  const previousGallons = previousMetrics.totalGallons;

  // Source breakdown matching inventory palette
  const slimGallons = metrics.slimRefills * 5;
  const roundGallons = metrics.roundRefills * 5;
  const bottledGallons =
    Math.round(
      ((Number(metrics.bottled500mlSold) * 0.5 +
        Number(metrics.bottled1LSold) * 1.0) /
        3.78541) *
      10
    ) / 10;

  const hasVolume = totalGallons > 0;
  const slimPct = hasVolume
    ? Math.round((slimGallons / totalGallons) * 100)
    : 0;
  const roundPct = hasVolume
    ? Math.round((roundGallons / totalGallons) * 100)
    : 0;
  const bottlePct =
    hasVolume && bottledGallons > 0
      ? Math.round((bottledGallons / totalGallons) * 100)
      : 0;

  return (
    <div className="bg-white rounded-lg border border-neutral-200 shadow-xs p-5 flex flex-col justify-between h-full space-y-4">
      {/* 1. Header */}
      <div className="flex items-center justify-between pb-3 border-b border-neutral-100">
        <div className="flex flex-col items-start gap-1">
          <div className="flex items-center gap-2">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-neutral-900">
              Water Dispensed
            </h2>
            {dateFilter !== "all" && (
              <TrendBadge
                current={metrics.totalGallons}
                previous={previousMetrics.totalGallons}
              />
            )}
          </div>

          <p className="text-[11px] text-neutral-500">
            Total volume & flow velocity
          </p>
        </div>

        <span className="text-[10px] font-mono font-medium text-neutral-600 bg-neutral-100 px-2 py-0.5 rounded">
          {chartData.badge}
        </span>
      </div>

      {/* 2. Volume Headline (Neutral Background) */}
      <div className="bg-neutral-50/80 rounded-lg p-3.5 border border-neutral-200/60">
        <div className="flex items-baseline justify-between">
          <div>
            <div className="text-[11px] font-medium uppercase tracking-wider text-neutral-500">
              Dispensed Volume
            </div>
            <div className="text-2xl font-bold tracking-tight text-neutral-900 font-mono mt-0.5">
              {totalGallons.toLocaleString()}{" "}
              <span className="text-xs font-normal text-neutral-500">gal</span>
            </div>
            <div className="text-xs text-neutral-500 font-mono mt-0.5">
              ~{totalLiters.toLocaleString()} Liters
            </div>
          </div>
        </div>
      </div>

      {/* 3. Smooth Area Chart */}
      <div className="flex-1 min-h-0 w-full flex flex-col justify-center">
        {totalGallons > 0 ? (
          <Chart
            type="area"
            height="100%"
            width="100%"
            series={chartData.series}
            options={{
              chart: { toolbar: { show: false }, fontFamily: "inherit" },
              colors: ["#0284c7"],
              stroke: { curve: "smooth", width: 2.5 },
              dataLabels: { enabled: false },
              markers: {
                size: chartData.categories.length === 1 ? 4 : 0,
                hover: { size: 5 }
              },
              fill: {
                type: "gradient",
                gradient: {
                  shadeIntensity: 1,
                  opacityFrom: 0.45,
                  opacityTo: 0.05,
                  stops: [0, 95, 100]
                }
              },
              grid: {
                borderColor: "#f1f5f9",
                strokeDashArray: 3,
                xaxis: { lines: { show: false } },
                yaxis: { lines: { show: true } }
              },
              xaxis: {
                type: "category",
                categories: chartData.categories,
                tickPlacement: "on",
                tickAmount:
                  dateFilter === "all"
                    ? 5
                    : chartData.categories.length > 12
                      ? 6
                      : undefined,
                labels: {
                  style: { colors: "#94a3b8", fontSize: "10px" },
                  rotate: 0,
                  hideOverlappingLabels: true,
                  formatter: (val: string) => {
                    if (typeof val === "string" && / 20\d{2}$/.test(val)) {
                      return val.replace(/ 20(\d{2})$/, " '$1");
                    }
                    return val;
                  }
                },
                axisBorder: { show: false },
                axisTicks: { show: false }
              },
              yaxis: {
                labels: {
                  formatter: (val: number) => `${Math.round(val)} gal`,
                  style: { colors: "#94a3b8", fontSize: "10px" }
                }
              },
              responsive: [
                {
                  breakpoint: 640,
                  options: {
                    xaxis: {
                      labels: {
                        show: false
                      }
                    }
                  }
                }
              ],
              tooltip: {
                theme: "dark",
                followCursor: true,
                fixed: { enabled: false },
                y: {
                  formatter: (val: number) =>
                    `${val.toLocaleString()} gal (~${Math.round(
                      val * 3.78541
                    )} L)`
                }
              }
            }}
          />
        ) : (
          <div className="h-full flex items-center justify-center text-xs text-neutral-400 bg-neutral-50/50 rounded-lg border border-dashed border-neutral-200">
            No water volume dispensed in this period
          </div>
        )}
      </div>

      {/* 4. Product / Dispenser Breakdown Bars */}
      <div className="space-y-3 pt-2 border-t border-neutral-100">
        <div className="text-[11px] font-semibold uppercase tracking-wider text-neutral-700">
          Source Distribution
        </div>

        {/* Slim Containers: #5B85AA */}
        <div className="space-y-1">
          <div className="flex items-center justify-between text-xs">
            <span className="flex items-center gap-1.5 text-neutral-600">
              <span className="w-2 h-2 rounded-full bg-[#5B85AA] inline-block"></span>
              Slim Containers (5 gal)
            </span>
            <span className="font-mono text-neutral-900 font-medium">
              {slimGallons.toLocaleString()} gal{" "}
              <span className="text-neutral-400 text-[11px]">({slimPct}%)</span>
            </span>
          </div>
          <div className="w-full h-1.5 bg-neutral-100 rounded-full overflow-hidden">
            <div
              className={`h-full bg-[#5B85AA] rounded-full transition-all duration-300 ${slimPct <= 0 ? "opacity-0" : ""
                }`}
              style={{ width: `${Math.min(slimPct, 100)}%` }}
            />
          </div>
        </div>

        {/* Round Containers: #414770 */}
        <div className="space-y-1">
          <div className="flex items-center justify-between text-xs">
            <span className="flex items-center gap-1.5 text-neutral-600">
              <span className="w-2 h-2 rounded-full bg-[#414770] inline-block"></span>
              Round Containers (5 gal)
            </span>
            <span className="font-mono text-neutral-900 font-medium">
              {roundGallons.toLocaleString()} gal{" "}
              <span className="text-neutral-400 text-[11px]">
                ({roundPct}%)
              </span>
            </span>
          </div>
          <div className="w-full h-1.5 bg-neutral-100 rounded-full overflow-hidden">
            <div
              className={`h-full bg-[#414770] rounded-full transition-all duration-300 ${roundPct <= 0 ? "opacity-0" : ""
                }`}
              style={{ width: `${Math.min(roundPct, 100)}%` }}
            />
          </div>
        </div>

        {/* Small Bottles: #D88373 */}
        <div className="space-y-1">
          <div className="flex items-center justify-between text-xs">
            <span className="flex items-center gap-1.5 text-neutral-600">
              <span className="w-2 h-2 rounded-full bg-[#D88373] inline-block"></span>
              Small Bottles (500ml / 1L)
            </span>
            <span className="font-mono text-neutral-900 font-medium">
              {bottledGallons.toLocaleString()} gal{" "}
              <span className="text-neutral-400 text-[11px]">
                ({bottlePct}%)
              </span>
            </span>
          </div>
          <div className="w-full h-1.5 bg-neutral-100 rounded-full overflow-hidden">
            <div
              className={`h-full bg-[#D88373] rounded-full transition-all duration-300 ${bottlePct <= 0 ? "opacity-0" : ""
                }`}
              style={{ width: `${Math.min(bottlePct, 100)}%` }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
