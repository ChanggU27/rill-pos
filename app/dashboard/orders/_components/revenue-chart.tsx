"use client";
import { useMemo } from "react";
import dynamic from "next/dynamic";
import type { Order } from "@/lib/definitions";
import type { DateFilter, LedgerMetrics } from "./orders-ledger-view";
import type { DateRange } from "react-day-picker";
import { formatCurrency } from "@/lib/utils";
import { TrendBadge } from "./ledger/trend-badge";

// Safe client-only dynamic import (prevents SSR crash)
const Chart = dynamic(() => import("react-apexcharts"), { ssr: false });

interface RevenueComparisonChartProps {
  orders: Order[];
  dateFilter: DateFilter;
  customRange?: DateRange;
  metrics: LedgerMetrics;
  previousMetrics: LedgerMetrics;
}

export default function RevenueComparisonChart({
  orders,
  dateFilter,
  customRange,
  metrics,
  previousMetrics
}: RevenueComparisonChartProps) {
  const chartData = useMemo(() => {
    const toISODate = (d: Date) => d.toISOString().split("T")[0];
    const now = new Date();

    // 1. Single Day
    if (dateFilter === "today" || dateFilter === "yesterday") {
      const isToday = dateFilter === "today";
      const targetDate = new Date(now);
      if (!isToday) targetDate.setDate(now.getDate() - 1);

      const comparisonDate = new Date(targetDate);
      comparisonDate.setDate(targetDate.getDate() - 7); // same day last week

      const targetDateStr = toISODate(targetDate);
      const comparisonDateStr = toISODate(comparisonDate);

      const slots = [
        { label: "8 AM", hour: 8, current: 0, previous: 0 },
        { label: "10 AM", hour: 10, current: 0, previous: 0 },
        { label: "12 PM", hour: 12, current: 0, previous: 0 },
        { label: "2 PM", hour: 14, current: 0, previous: 0 },
        { label: "4 PM", hour: 16, current: 0, previous: 0 },
        { label: "6 PM", hour: 18, current: 0, previous: 0 },
        { label: "8 PM", hour: 20, current: 0, previous: 0 }
      ];

      orders.forEach((order) => {
        if (order.status === "cancelled" || order.payment_status !== "paid")
          return;
        const orderDate = new Date(order.created_at);
        const orderDateStr = toISODate(orderDate);
        const orderHour = orderDate.getHours();

        let targetSlot = slots[0];
        for (const slot of slots) {
          if (orderHour >= slot.hour - 1) targetSlot = slot;
        }

        const amount = Number(order.total_amount) || 0;
        if (orderDateStr === targetDateStr) {
          targetSlot.current += amount;
        } else if (orderDateStr === comparisonDateStr) {
          targetSlot.previous += amount;
        }
      });

      return {
        title: isToday
          ? "Today vs Same Day Last Week"
          : "Yesterday vs Same Day Last Week",
        badge: isToday ? "Hourly" : "Yesterday",
        categories: slots.map((s) => s.label),
        series: [
          {
            name: isToday ? "Today" : "Yesterday",
            data: slots.map((s) => s.current)
          },
          { name: "Last Week", data: slots.map((s) => s.previous) }
        ]
      };
    }

    // 2. All Time or This Year (Group by Month)
    // 2. This Year (Jan-Dec: This Year vs Last Year)
    if (dateFilter === "thisYear") {
      const months: {
        label: string;
        monthIndex: number;
        current: number;
        previous: number;
      }[] = [];

      for (let i = 0; i < 12; i++) {
        const d = new Date(now.getFullYear(), i, 1);
        const label = new Intl.DateTimeFormat("en-PH", {
          month: "short"
        }).format(d);
        months.push({ label, monthIndex: i, current: 0, previous: 0 });
      }

      orders.forEach((order) => {
        if (order.status === "cancelled" || order.payment_status !== "paid")
          return;
        const d = new Date(order.created_at);
        const orderYear = d.getFullYear();
        const orderMonth = d.getMonth();

        const match = months[orderMonth];
        if (match) {
          if (orderYear === now.getFullYear()) {
            match.current += Number(order.total_amount) || 0;
          } else if (orderYear === now.getFullYear() - 1) {
            match.previous += Number(order.total_amount) || 0;
          }
        }
      });

      return {
        title: "This Year vs Last Year",
        badge: "Monthly",
        categories: months.map((m) => m.label),
        series: [
          { name: "This Year", data: months.map((m) => m.current) },
          { name: "Last Year", data: months.map((m) => m.previous) }
        ]
      };
    }

    if (dateFilter === "all") {
      // Find earliest order timestamp without call stack explosion
      let earliestTime = Infinity;
      for (let i = 0; i < orders.length; i++) {
        const t = new Date(orders[i].created_at).getTime();
        if (t < earliestTime) earliestTime = t;
      }
      const earliestDate =
        earliestTime === Infinity ? new Date() : new Date(earliestTime);
      const months: { label: string; yearMonth: string; current: number }[] =
        [];
      // Start at the earliest month and loop until the current month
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
        months.push({ label, yearMonth, current: 0 });
        // Advance loop by 1 month
        iterDate.setMonth(iterDate.getMonth() + 1);
      }

      const monthMap = new Map(months.map((m) => [m.yearMonth, m]));
      orders.forEach((order) => {
        if (order.status === "cancelled" || order.payment_status !== "paid")
          return;
        const d = new Date(order.created_at);
        const yearMonth = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
        const match = monthMap.get(yearMonth);
        if (match) match.current += Number(order.total_amount) || 0;
      });
      return {
        title: "All Time Revenue (Lifetime)",
        badge: "Monthly",
        categories: months.map((m) => m.label),
        series: [{ name: "Revenue", data: months.map((m) => m.current) }]
      };
    }

    // 4. Custom Range (Dynamically bucket by Day or Month)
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
        const comparisonDate = new Date(earliestDate);
        comparisonDate.setDate(earliestDate.getDate() - 7);
        const comparisonDateStr = toISODate(comparisonDate);

        const slots = [
          { label: "8 AM", hour: 8, current: 0, previous: 0 },
          { label: "10 AM", hour: 10, current: 0, previous: 0 },
          { label: "12 PM", hour: 12, current: 0, previous: 0 },
          { label: "2 PM", hour: 14, current: 0, previous: 0 },
          { label: "4 PM", hour: 16, current: 0, previous: 0 },
          { label: "6 PM", hour: 18, current: 0, previous: 0 },
          { label: "8 PM", hour: 20, current: 0, previous: 0 }
        ];

        orders.forEach((order) => {
          if (order.status === "cancelled" || order.payment_status !== "paid")
            return;
          const orderDate = new Date(order.created_at);
          const orderDateStr = toISODate(orderDate);
          const orderHour = orderDate.getHours();

          let targetSlot = slots[0];
          for (const slot of slots) {
            if (orderHour >= slot.hour - 1) targetSlot = slot;
          }

          const amount = Number(order.total_amount) || 0;
          if (orderDateStr === targetDateStr) {
            targetSlot.current += amount;
          } else if (orderDateStr === comparisonDateStr) {
            targetSlot.previous += amount;
          }
        });

        return {
          title: `Sales on ${new Intl.DateTimeFormat("en-PH", {
            month: "short",
            day: "numeric"
          }).format(earliestDate)}`,
          badge: "Hourly",
          categories: slots.map((s) => s.label),
          series: [
            {
              name: "Selected Day",
              data: slots.map((s) => s.current)
            },
            { name: "Prior Week", data: slots.map((s) => s.previous) }
          ]
        };
      }

      const diffDays = Math.ceil(
        (latestDate.getTime() - earliestDate.getTime()) / (1000 * 60 * 60 * 24)
      );
      const useMonths = diffDays > 60;

      const buckets: { label: string; key: string; current: number }[] = [];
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
          buckets.push({ label, key, current: 0 });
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
          buckets.push({ label, key, current: 0 });
          iterDate.setDate(iterDate.getDate() + 1);
        }
      }

      const bucketMap = new Map(buckets.map((b) => [b.key, b]));

      orders.forEach((order) => {
        if (order.status === "cancelled" || order.payment_status !== "paid")
          return;
        const d = new Date(order.created_at);
        const key = useMonths
          ? `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`
          : toISODate(d);

        const match = bucketMap.get(key);
        if (match) match.current += Number(order.total_amount) || 0;
      });

      return {
        title: "Custom Range Revenue",
        badge: useMonths ? "Monthly" : "Daily",
        categories: buckets.map((b) => b.label),
        series: [{ name: "Revenue", data: buckets.map((b) => b.current) }]
      };
    }

    const dayCount = dateFilter === "30days" ? 30 : 7;
    const currentName = dateFilter === "30days" ? "Past 30 Days" : "This Week";
    const previousName =
      dateFilter === "30days" ? "Prior 30 Days" : "Last Week";

    const days: {
      label: string;
      currentStr: string;
      previousStr: string;
      current: number;
      previous: number;
    }[] = [];

    for (let i = dayCount - 1; i >= 0; i--) {
      const curDate = new Date(now);
      curDate.setDate(now.getDate() - i);

      const prevDate = new Date(now);
      prevDate.setDate(now.getDate() - i - dayCount);

      const label = new Intl.DateTimeFormat("en-PH", {
        weekday: dayCount === 7 ? "short" : undefined,
        month: "numeric",
        day: "numeric"
      }).format(curDate);

      days.push({
        label,
        currentStr: toISODate(curDate),
        previousStr: toISODate(prevDate),
        current: 0,
        previous: 0
      });
    }

    const curDayMap = new Map(days.map((d) => [d.currentStr, d]));
    const prevDayMap = new Map(days.map((d) => [d.previousStr, d]));

    orders.forEach((order) => {
      if (order.status === "cancelled" || order.payment_status !== "paid")
        return;
      const orderDateStr = toISODate(new Date(order.created_at));
      const amount = Number(order.total_amount) || 0;

      const curMatch = curDayMap.get(orderDateStr);
      if (curMatch) curMatch.current += amount;

      const prevMatch = prevDayMap.get(orderDateStr);
      if (prevMatch) prevMatch.previous += amount;
    });

    return {
      title: `${currentName} vs ${previousName}`,
      badge: dateFilter === "30days" ? "30 Days" : "Weekly",
      categories: days.map((d) => d.label),
      series: [
        { name: currentName, data: days.map((d) => d.current) },
        { name: previousName, data: days.map((d) => d.previous) }
      ]
    };
  }, [orders, dateFilter, customRange]);

  return (
    <div className="bg-white p-5 rounded-lg border border-neutral-200 shadow-xs">
      <div className="flex items-start sm:items-center justify-between gap-2 sm:gap-0 pb-3 border-b border-neutral-100">
        <div className="flex flex-col items-start gap-1 min-w-0 flex-1 sm:flex-initial">
          <div className="flex items-center gap-2">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-neutral-900">
              {chartData.title}
            </h2>
            {/* Desktop: TrendBadge right beside the title */}
            {dateFilter !== "all" && (
              <span className="hidden sm:inline-flex">
                <TrendBadge
                  current={metrics.grossRevenue}
                  previous={previousMetrics.grossRevenue}
                />
              </span>
            )}
          </div>
          <p className="text-[11px] text-neutral-500 whitespace-nowrap overflow-hidden text-ellipsis">
            Period-over-period sales performance comparison
          </p>
        </div>
        {/* Right side: On mobile, TrendBadge and range badge are grouped together; on PC, only range badge */}
        <div className="flex items-center gap-1.5 shrink-0 pt-0.5 sm:pt-0">
          {dateFilter !== "all" && (
            <span className="sm:hidden inline-flex">
              <TrendBadge
                current={metrics.grossRevenue}
                previous={previousMetrics.grossRevenue}
              />
            </span>
          )}
          <span className="text-[10px] font-mono font-medium text-neutral-600 bg-neutral-100 px-2 py-0.5 rounded">
            {chartData.badge}
          </span>
        </div>
      </div>

      {/* Line chart*/}
      <div className="pt-4 h-[240px] w-full">
        <Chart
          type="area"
          height="100%"
          width="100%"
          series={chartData.series}
          options={{
            chart: {
              toolbar: { show: false },
              fontFamily: "inherit"
            },

            colors: ["#16a34a", "#a1a1aa"],
            stroke: {
              curve: "smooth",
              width: chartData.series.length === 1 ? [2.5] : [2.5, 2],
              dashArray: chartData.series.length === 1 ? [0] : [0, 5]
            },
            fill: {
              type: "gradient",
              gradient: {
                shadeIntensity: 1,
                opacityFrom: chartData.series.length === 1 ? 0.45 : [0.4, 0.08],
                opacityTo: chartData.series.length === 1 ? 0.05 : [0.05, 0.01],
                stops: [0, 95, 100]
              }
            },
            dataLabels: { enabled: false },
            markers: {
              size: chartData.categories.length === 1 ? 4 : 0,
              hover: { size: 5 }
            },
            legend: {
              show: true,
              position: "top",
              horizontalAlign: "right",
              fontSize: "11px",
              labels: { colors: "#71717a" }
            },
            grid: {
              borderColor: "#f4f4f5",
              strokeDashArray: 4,
              yaxis: { lines: { show: true } }
            },
            xaxis: {
              type: "category",
              categories: chartData.categories,
              tickPlacement: "on",
              tickAmount: chartData.categories.length > 12 ? 10 : undefined,
              labels: {
                style: { colors: "#71717a", fontSize: "11px" },
                rotate: 0,
                hideOverlappingLabels: true
              },
              axisBorder: { show: false },
              axisTicks: { show: false }
            },
            yaxis: {
              labels: {
                formatter: (val: number) => `₱${val.toLocaleString()}`,
                style: { colors: "#71717a", fontSize: "11px" }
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
              y: { formatter: (val: number) => formatCurrency(val) }
            }
          }}
        />
      </div>
    </div>
  );
}
