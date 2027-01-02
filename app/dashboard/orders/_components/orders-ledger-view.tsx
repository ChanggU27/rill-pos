"use client";

import { useState, useMemo, useEffect } from "react";
import type { Order, StationPricing } from "@/lib/definitions";
import RevenueComparisonChart from "./revenue-chart";
import OrdersTable from "./orders-data-table";
import WaterDispensedChart from "./water-dispensed-chart";
import type { DateRange } from "react-day-picker";
import { DateFilterTabs } from "./ledger/date-filter";
import { MetricsBar } from "./ledger/metrics-bar";
import DocumentArrowDownIcon from "@heroicons/react/24/outline/DocumentArrowDownIcon";
import ContainerPie from "./container-pie";


export type DateFilter =
  | "all"
  | "today"
  | "yesterday"
  | "7days"
  | "30days"
  | "thisYear"
  | "custom";
export type PaymentStatusFilter = "all" | "paid" | "unpaid";
export type PaymentMethodFilter = "all" | "cash" | "online";

export interface LedgerMetrics {
  grossRevenue: number;
  cashCollected: number;
  cashOrdersCount: number;
  onlineOrdersCount: number;
  onlineCollected: number;
  unpaidReceivables: number;
  totalGallons: number;
  roundRefills: number;
  slimRefills: number;
  ordersCount: number;
  newRoundSold: number;
  newSlimSold: number;
  bottled500mlSold: number;
  bottled1LSold: number;
  totalBottlesSold: number;

  // Channel breakdown
  walkInRevenue: number;
  deliveryRevenue: number;
  walkInOrdersCount: number;
  deliveryOrdersCount: number;
}


interface OrdersLedgerProps {
  initialOrders: Order[];
  pricing?: StationPricing;
}

export function calculateLedgerMetrics(orders: Order[]): LedgerMetrics {


  const result = orders.reduce(
    (acc, order) => {
      const isCancelled = order.status === "cancelled";
      if (isCancelled) return acc;

      const amount = Number(order.total_amount) || 0;
      const isPaid = order.payment_status === "paid";

      const roundRefill = Number(order.round_refill_qty) || 0;
      const slimRefill = Number(order.slim_refill_qty) || 0;
      const newRound = Number(order.new_round_qty) || 0;
      const newSlim = Number(order.new_slim_qty) || 0;

      const bottled500ml = Number(order.bottled_500ml_qty) || 0;
      const bottled1L = Number(order.bottled_1L_qty) || 0;

      const bottleGallons = (bottled500ml * 0.5 + bottled1L * 1.0) / 3.78541;

      acc.roundRefills += roundRefill;
      acc.slimRefills += slimRefill;

      acc.newRoundSold += newRound;
      acc.newSlimSold += newSlim;

      acc.bottled500mlSold += bottled500ml;
      acc.bottled1LSold += bottled1L;
      acc.totalBottlesSold += bottled500ml + bottled1L;

      acc.totalGallons += (roundRefill + slimRefill) * 5 + bottleGallons;
      acc.ordersCount += 1;


      if (isPaid) {
        acc.grossRevenue += amount;
        if (order.payment_method === "cash") {
          acc.cashCollected += amount;
          acc.cashOrdersCount += 1;
        } else {
          acc.onlineCollected += amount;
          acc.onlineOrdersCount += 1;
        }
      } else {
        acc.unpaidReceivables += amount;
      }

      if (order.order_type === "walk_in") {
        acc.walkInOrdersCount += 1;
        if (isPaid) acc.walkInRevenue += amount;
      } else {
        acc.deliveryOrdersCount += 1;
        if (isPaid) acc.deliveryRevenue += amount;
      }

      return acc;
    },
    {
      grossRevenue: 0,
      walkInRevenue: 0,
      deliveryRevenue: 0,
      walkInOrdersCount: 0,
      deliveryOrdersCount: 0,
      cashCollected: 0,
      cashOrdersCount: 0,
      onlineOrdersCount: 0,
      onlineCollected: 0,
      unpaidReceivables: 0,
      totalGallons: 0,
      roundRefills: 0,
      slimRefills: 0,
      newRoundSold: 0,
      newSlimSold: 0,
      ordersCount: 0,
      bottled500mlSold: 0,
      bottled1LSold: 0,
      totalBottlesSold: 0
    }
  );

  result.totalGallons = Math.round(result.totalGallons * 100) / 100;

  return result;
}

export default function OrdersLedger({ initialOrders, pricing }: OrdersLedgerProps) {
  const [historicalOrders, setHistoricalOrders] = useState<Order[] | null>(null);
  const [cachedFilterKey, setCachedFilterKey] = useState<string | null>(null);
  const [dateFilter, setDateFilter] = useState<DateFilter>("today");
  const [customRange, setCustomRange] = useState<DateRange | undefined>(undefined);
  const [isLoading, setIsLoading] = useState(false);

  const isDeepFilter =
    dateFilter === "thisYear" ||
    dateFilter === "all" ||
    (dateFilter === "custom" && Boolean(customRange?.from));

  const orders =
    isDeepFilter && historicalOrders ? historicalOrders : initialOrders;

  useEffect(() => {
    if (
      dateFilter !== "thisYear" &&
      dateFilter !== "all" &&
      !(dateFilter === "custom" && customRange?.from)
    ) {
      return;
    }

    const currentKey =
      dateFilter === "custom"
        ? `custom:${customRange?.from ? new Date(customRange.from).toISOString() : ""}`
        : dateFilter;

    // Only skip if THIS exact filter is already loaded
    if (cachedFilterKey === currentKey && historicalOrders) {
      return;
    }

    const controller = new AbortController();
    setIsLoading(true);

    let start = new Date();
    const end = new Date();

    if (dateFilter === "thisYear") {
      start = new Date(new Date().getFullYear() - 1, 0, 1);
    } else if (dateFilter === "all") {
      start = new Date(2020, 0, 1);
    } else if (dateFilter === "custom" && customRange?.from) {
      const from = new Date(customRange.from);
      const to = new Date(customRange.to || customRange.from);
      const duration = to.getTime() - from.getTime();
      start = new Date(from.getTime() - duration);
      end.setTime(to.getTime() + 86400000);
    }

    fetch(
      `/api/orders/historical?start=${start.toISOString()}&end=${end.toISOString()}`,
      { signal: controller.signal }
    )
      .then(async (res) => {
        if (!res.ok) throw new Error("Failed to fetch historical data from API");
        return res.json();
      })
      .then((deepData: Order[]) => {
        setHistoricalOrders(deepData);
        setCachedFilterKey(currentKey);
      })
      .catch((error: unknown) => {
        if (error instanceof DOMException && error.name === "AbortError") {
          return;
        }
        console.error("Failed to load historical data", error);
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      });

    return () => {
      controller.abort();
    };
  }, [dateFilter, customRange, cachedFilterKey, historicalOrders]);


  const filteredOrders = useMemo(() => {
    if (dateFilter === "all") return orders;
    const now = new Date();

    return orders.filter((order) => {
      const orderDate = new Date(order.created_at);

      if (dateFilter === "today") {
        const isToday =
          orderDate.getDate() === now.getDate() &&
          orderDate.getMonth() === now.getMonth() &&
          orderDate.getFullYear() === now.getFullYear();
        if (!isToday) return false;
      } else if (dateFilter === "yesterday") {
        const yesterday = new Date(now);
        yesterday.setDate(now.getDate() - 1);
        const isYesterday =
          orderDate.getDate() === yesterday.getDate() &&
          orderDate.getMonth() === yesterday.getMonth() &&
          orderDate.getFullYear() === yesterday.getFullYear();
        if (!isYesterday) return false;
      } else if (dateFilter === "7days") {
        const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        if (orderDate < sevenDaysAgo) return false;
      } else if (dateFilter === "30days") {
        const thirtyDaysAgo = new Date(
          now.getTime() - 30 * 24 * 60 * 60 * 1000
        );
        if (orderDate < thirtyDaysAgo) return false;
      } else if (dateFilter === "thisYear") {
        const startOfYear = new Date(now.getFullYear(), 0, 1);
        if (orderDate < startOfYear) return false;
      } else if (dateFilter === "custom" && customRange?.from) {
        const start = new Date(customRange.from);
        start.setHours(0, 0, 0, 0);

        const end = new Date(customRange.to || customRange.from);
        end.setHours(23, 59, 59, 999);

        if (orderDate < start || orderDate > end) return false;
      }

      return true;
    });
  }, [orders, dateFilter, customRange]);

  const previousFilteredOrders = useMemo(() => {
    if (dateFilter === "all") return [];
    const now = new Date();

    return orders.filter((order) => {
      const orderDate = new Date(order.created_at);

      if (dateFilter === "today") {
        const lastWeekToday = new Date(now);
        lastWeekToday.setDate(now.getDate() - 7);
        return (
          orderDate.getDate() === lastWeekToday.getDate() &&
          orderDate.getMonth() === lastWeekToday.getMonth() &&
          orderDate.getFullYear() === lastWeekToday.getFullYear()
        );
      } else if (dateFilter === "yesterday") {
        const lastWeekYesterday = new Date(now);
        lastWeekYesterday.setDate(now.getDate() - 8);
        return (
          orderDate.getDate() === lastWeekYesterday.getDate() &&
          orderDate.getMonth() === lastWeekYesterday.getMonth() &&
          orderDate.getFullYear() === lastWeekYesterday.getFullYear()
        );
      } else if (dateFilter === "7days") {
        const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        const fourteenDaysAgo = new Date(
          now.getTime() - 14 * 24 * 60 * 60 * 1000
        );
        return orderDate >= fourteenDaysAgo && orderDate < sevenDaysAgo;
      } else if (dateFilter === "30days") {
        const thirtyDaysAgo = new Date(
          now.getTime() - 30 * 24 * 60 * 60 * 1000
        );
        const sixtyDaysAgo = new Date(now.getTime() - 60 * 24 * 60 * 60 * 1000);
        return orderDate >= sixtyDaysAgo && orderDate < thirtyDaysAgo;
      } else if (dateFilter === "thisYear") {
        const startOfLastYear = new Date(now.getFullYear() - 1, 0, 1);
        const endOfLastYear = new Date(
          now.getFullYear() - 1,
          11,
          31,
          23,
          59,
          59,
          999
        );
        return orderDate >= startOfLastYear && orderDate <= endOfLastYear;
      } else if (dateFilter === "custom" && customRange?.from) {
        const start = new Date(customRange.from);
        start.setHours(0, 0, 0, 0);
        const end = new Date(customRange.to || customRange.from);
        end.setHours(23, 59, 59, 999);
        const duration = end.getTime() - start.getTime();
        const prevStart = new Date(start.getTime() - duration);
        const prevEnd = new Date(start.getTime() - 1);
        return orderDate >= prevStart && orderDate <= prevEnd;
      }

      return false;
    });
  }, [orders, dateFilter, customRange]);

  const previousMetrics = useMemo(() => {
    return calculateLedgerMetrics(previousFilteredOrders);
  }, [previousFilteredOrders]);

  const metrics = useMemo(() => {
    return calculateLedgerMetrics(filteredOrders);
  }, [filteredOrders]);

  return (
    <div className="space-y-6">
      {/* 1. Header & Segmented Time Filter */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-3 border-b border-neutral-200">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-neutral-900 uppercase">
            Orders Ledger & Sales
          </h1>
          <p className="text-xs text-neutral-500 mt-0.5"></p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Date Filter Presets & Custom Calendar */}
          <DateFilterTabs
            orders={orders}
            dateFilter={dateFilter}
            customRange={customRange}
            onDateFilterChange={setDateFilter}
            onCustomRangeChange={setCustomRange}
          />

          <button
            onClick={async () => {
              let reportTitle = "";

              if (dateFilter === "custom" || customRange?.from) {
                const rawFrom = customRange?.from;
                const rawTo = customRange?.to || rawFrom;

                let fromDate = rawFrom ? new Date(rawFrom) : null;
                let toDate = rawTo ? new Date(rawTo) : null;

                // Fallback: If custom dates aren't directly available, infer from filtered orders
                if (!fromDate || isNaN(fromDate.getTime())) {
                  const timestamps = filteredOrders
                    .filter((o) => o.status !== "cancelled")
                    .map((o) => new Date(o.created_at).getTime())
                    .filter((t) => !isNaN(t));

                  if (timestamps.length > 0) {
                    fromDate = new Date(Math.min(...timestamps));
                    toDate = new Date(Math.max(...timestamps));
                  }
                }

                if (fromDate && !isNaN(fromDate.getTime())) {
                  const formatOpts: Intl.DateTimeFormatOptions = {
                    month: "short",
                    day: "numeric"
                  };
                  const fromStr = fromDate.toLocaleDateString("en-US", formatOpts);
                  const currentYear = new Date().getFullYear();
                  const validToDate =
                    toDate && !isNaN(toDate.getTime()) ? toDate : fromDate;

                  if (fromDate.toDateString() !== validToDate.toDateString()) {
                    const toStr = validToDate.toLocaleDateString("en-US", formatOpts);
                    const fromYear = fromDate.getFullYear();
                    const toYear = validToDate.getFullYear();

                    if (fromYear === toYear) {
                      reportTitle =
                        fromYear === currentYear
                          ? `${fromStr} - ${toStr}`
                          : `${fromStr} - ${toStr}, ${toYear}`;
                    } else {
                      reportTitle = `${fromStr} ${fromYear} - ${toStr} ${toYear}`;
                    }
                  } else {
                    reportTitle =
                      fromDate.getFullYear() === currentYear
                        ? fromStr
                        : `${fromStr}, ${fromDate.getFullYear()}`;
                  }
                }
              }

              if (!reportTitle) {
                const titleMap: Record<string, string> = {
                  today: "Today",
                  yesterday: "Yesterday",
                  "7days": "Weekly (Last 7 Days)",
                  "30days": "Monthly (Last 30 Days)",
                  thisYear: "This Year",
                  all: "All Time"
                };
                reportTitle = titleMap[dateFilter] || "All Time";
              }

              const { generateLedgerPDF } = await import("@/lib/export-pdf");
              generateLedgerPDF(filteredOrders, reportTitle, pricing);

            }}
            className="inline-flex h-8 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-mono transition-colors border-neutral-200 bg-neutral-900 text-white hover:bg-neutral-700"
          >
            <DocumentArrowDownIcon className="w-4 h-4" />
            <span>Export to PDF</span>
          </button>
        </div>
      </div>

      {/* 2. Unified Financial Metrics Bar */}
      <div className="relative space-y-6">
        {/* Loading Overlay / Spinner */}
        {isLoading && (
          <div className="absolute inset-0 z-[50] bg-white/50 backdrop-blur-[2px] rounded-xl transition-all">
            <div className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-[51]">
              <div className="w-10 h-10 border-4 border-neutral-200 border-t-neutral-900 rounded-full animate-spin shadow-md bg-white"></div>
            </div>
          </div>
        )}
        <MetricsBar
          metrics={metrics}
          previousMetrics={previousMetrics}
          dateFilter={dateFilter}
        />

        {/* 2.5 Analytics Charts Panel */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {/* Left: Dual Revenue Comparison Chart */}
          <div className="lg:col-span-2">
            <RevenueComparisonChart
              orders={orders}
              dateFilter={dateFilter}
              customRange={customRange}
              metrics={metrics}
              previousMetrics={previousMetrics}
            />
          </div>

          <ContainerPie metrics={metrics} dateFilter={dateFilter} />
        </div>

        {/* 3. Water Dispensed Chart & Search & Filter Table */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch lg:h-[550px] lg:max-h-[550px]">
          <div className="lg:col-span-5 xl:col-span-5 h-full min-h-0">
            <WaterDispensedChart
              orders={orders}
              dateFilter={dateFilter}
              customRange={customRange}
              metrics={metrics}
              previousMetrics={previousMetrics}
            />
          </div>
          <div className="lg:col-span-7 xl:col-span-7 min-w-0 h-full min-h-0 flex flex-col">
            <OrdersTable orders={filteredOrders} />
          </div>
        </div>
      </div>
    </div>
  );
}
