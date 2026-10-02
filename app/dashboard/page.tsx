import {
  fetchPosDashboardData,
  fetchActiveOrders,
  fetchCustomers,
  fetchWeeklyRevenue,
  fetchInventory
} from "@/lib/data";
import PosTicker from "@/components/pos/metrics-ribbon";
import OrderQueue from "@/components/pos/active-order-queue";
import QuickRefillPad from "@/components/pos/refill-pad";

export default async function DashboardPage() {
  const [metrics, orders, customers, weeklyRevenue, inventory] =
    await Promise.all([
      fetchPosDashboardData(),
      fetchActiveOrders(),
      fetchCustomers(),
      fetchWeeklyRevenue(),
      fetchInventory()
    ]);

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
          <QuickRefillPad customers={customers} inventory={inventory} />
        </div>
      </div>
    </div>
  );
}
