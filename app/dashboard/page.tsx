import {
  fetchPosDashboardData,
  fetchLedgerOrders,
  fetchCustomers,
} from "@/lib/data";
import type { DailyRevenueStat } from "@/lib/definitions";
import PosTicker from "@/components/pos/metrics-ribbon";
import OrderQueue from "@/components/pos/active-order-queue";
import QuickRefillPad from "@/components/pos/refill-pad";

function manilaDateStr(date: Date): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Manila",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}

function computeWeeklyRevenue(
  orders: Awaited<ReturnType<typeof fetchLedgerOrders>>,
): DailyRevenueStat[] {
  // Get today as a Manila-local date string, then parse it
  const todayStr = manilaDateStr(new Date()); // e.g. "2026-09-23"
  const [yr, mo, dy] = todayStr.split("-").map(Number);

  // Build 7 days (oldest → newest), generating each date in Manila time
  const days: DailyRevenueStat[] = Array.from({ length: 7 }, (_, i) => {
    // Subtract days using UTC midnight for that Manila calendar day
    const d = new Date(Date.UTC(yr, mo - 1, dy - (6 - i)));
    return { date: manilaDateStr(d), revenue: 0, gallons: 0 };
  });

  // O(1) lookup map: date string → stat object
  const dayMap = new Map(days.map((d) => [d.date, d]));

  for (const order of orders) {
    if (order.status === "cancelled") continue;
    const dateStr = manilaDateStr(new Date(order.created_at));
    const day = dayMap.get(dateStr);
    if (!day) continue;
    if (order.payment_status === "paid")
      day.revenue += Number(order.total_amount);
    day.gallons +=
      (Number(order.round_refill_qty) + Number(order.slim_refill_qty)) * 5;
  }

  return days;
}

export default async function DashboardPage() {
  const [metrics, orders, customers] = await Promise.all([
    fetchPosDashboardData(),
    fetchLedgerOrders(),
    fetchCustomers(),
  ]);

  const weeklyRevenue = computeWeeklyRevenue(orders);

  return (
    <div className="space-y-2">
      {/* Top Ticker Ribbon */}
      <PosTicker metrics={metrics} weeklyRevenue={weeklyRevenue} />
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* Left Column (Queue & Analytics below) */}
        <div className="lg:col-span-7 space-y-3">
          <OrderQueue orders={orders} />
        </div>
        {/* Right Column (Dispatch & Refill Pad) */}
        <div className="lg:col-span-5">
          <QuickRefillPad customers={customers} />
        </div>
      </div>
    </div>
  );
}
