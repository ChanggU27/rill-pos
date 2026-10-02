"use client";

import { useState, useMemo, useEffect } from "react";
import type { Order } from "@/lib/definitions";
import dynamic from "next/dynamic";
import RevenueComparisonChart from "@/components/orders/revenue-chart";
import OrdersTable from "@/components/orders/orders-data-table";
import type { DateRange } from "react-day-picker";
import { DateFilterTabs } from "./ledger/date-filter";
import { ReconciliationBar } from "./ledger/reconciliation-bar";
import { generateLedgerPDF } from "@/lib/export-pdf";
import DocumentArrowDownIcon from "@heroicons/react/24/outline/DocumentArrowDownIcon";

const Chart = dynamic(() => import("react-apexcharts"), { ssr: false });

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
}

interface OrdersLedgerProps {
  initialOrders: Order[];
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

      return acc;
    },
    {
      grossRevenue: 0,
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

export default function OrdersLedger({ initialOrders }: OrdersLedgerProps) {
  const [historicalOrders, setHistoricalOrders] = useState<Order[] | null>(
    null
  );
  const [dateFilter, setDateFilter] = useState<DateFilter>("today");
  const [customRange, setCustomRange] = useState<DateRange | undefined>(
    undefined
  );
  const [isLoading, setIsLoading] = useState(false);

  const isDeepFilter =
    dateFilter === "thisYear" ||
    dateFilter === "all" ||
    (dateFilter === "custom" && Boolean(customRange?.from));

  const orders =
    isDeepFilter && historicalOrders ? historicalOrders : initialOrders;

  useEffect(() => {
    async function loadDeepHistory() {
      if (
        dateFilter === "thisYear" ||
        dateFilter === "all" ||
        (dateFilter === "custom" && customRange?.from)
      ) {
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

        try {
          const res = await fetch(
            `/api/orders/historical?start=${start.toISOString()}&end=${end.toISOString()}`
          );
          if (!res.ok)
            throw new Error("Failed to fetch historical data from API");

          const deepData = await res.json();
          setHistoricalOrders(deepData);
        } catch (error) {
          console.error("Failed to load historical data", error);
        } finally {
          setIsLoading(false);
        }
      } else {
        setHistoricalOrders(null);
      }
    }

    loadDeepHistory();
  }, [dateFilter, customRange]);

  const filteredOrders = useMemo(() => {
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
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-neutral-200">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-neutral-900 uppercase">
            Orders Ledger & Sales
          </h1>
          <p className="text-xs text-neutral-500 mt-0.5"></p>
        </div>

        <div className="flex items-center gap-2">
          {/* Date Filter Presets & Custom Calendar */}
          <DateFilterTabs
            orders={orders}
            dateFilter={dateFilter}
            customRange={customRange}
            onDateFilterChange={setDateFilter}
            onCustomRangeChange={setCustomRange}
          />

          <button
            onClick={() => {
              const titleMap = {
                today: "Today",
                yesterday: "Yesterday",
                "7days": "Weekly (Last 7 Days)",
                "30days": "Monthly (Last 30 Days)",
                thisYear: "This Year",
                all: "All Time",
                custom: "Custom Range"
              };
              generateLedgerPDF(
                filteredOrders,
                titleMap[dateFilter as keyof typeof titleMap] || "Report"
              );
            }}
            className="inline-flex h-8 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-mono transition-colors border-neutral-200 bg-neutral-900 text-white hover:bg-neutral-700"
          >
            <DocumentArrowDownIcon className="w-4 h-4" />
            <span className="hidden sm:inline">Export PDF</span>
          </button>
        </div>
      </div>

      {/* 2. Unified Financial Reconciliation Bar */}
      <div className="relative space-y-6">
        {/* Loading Overlay / Spinner */}
        {isLoading && (
          <div className="absolute inset-0 z-[50] bg-white/50 backdrop-blur-[2px] rounded-xl transition-all">
            <div className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-[51]">
              <div className="w-10 h-10 border-4 border-neutral-200 border-t-neutral-900 rounded-full animate-spin shadow-md bg-white"></div>
            </div>
          </div>
        )}
        <ReconciliationBar
          metrics={metrics}
          previousMetrics={previousMetrics}
          dateFilter={dateFilter}
        />

        {/* 2.5 Analytics Charts Panel */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {/* Left: Dual Revenue Comparison Chart */}
          <div className="lg:col-span-2">
            <RevenueComparisonChart orders={orders} dateFilter={dateFilter} />
          </div>

          {/* Right: Container Distribution Donut (Slim vs Round) */}
          <div className="bg-white p-5 rounded-lg border border-neutral-200 shadow-xs flex flex-col justify-between">
            <div className="pb-3 border-b border-neutral-100">
              <h2 className="text-xs font-semibold uppercase tracking-wider">
                Container Breakdown
              </h2>
              <p className="text-xs text-neutral-400 mt-0.5">
                Slim faucet vs Round dispenser volume
              </p>
            </div>

            <div className="py-2 flex items-center justify-center h-[180px]">
              {metrics.slimRefills + metrics.roundRefills > 0 ? (
                <Chart
                  type="donut"
                  height="100%"
                  series={[metrics.slimRefills, metrics.roundRefills]}
                  options={{
                    chart: { fontFamily: "inherit" },
                    labels: ["Slim Containers", "Round Containers"],
                    colors: ["#2B53CE", "#737373"],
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
                        formatter: (val: number) =>
                          `${val.toLocaleString()} units`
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
                {(metrics.slimRefills + metrics.roundRefills).toLocaleString()}{" "}
                containers
              </span>
            </div>
          </div>
        </div>

        {/* 3. Search & Filter Table */}
        <OrdersTable orders={filteredOrders} />
      </div>
    </div>
  );
}
