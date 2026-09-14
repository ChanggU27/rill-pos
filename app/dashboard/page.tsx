import { fetchPosDashboardData, fetchLatestOrders } from "@/lib/data";
import PosTicker from "@/app/ui/dashboard/cards";
import OrderQueue from "@/app/ui/dashboard/order-queue";
export default async function DashboardPage() {
  const [metrics, orders] = await Promise.all([
    fetchPosDashboardData(),
    fetchLatestOrders(),
  ]);
  return (
    <div className="space-y-4">
      {/* Top Ticker Ribbon */}
      <PosTicker metrics={metrics} />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* Left Column */}
        <div className="lg:col-span-7">
          <OrderQueue orders={orders} />
        </div>
        {/* Right Column */}
        <div className="lg:col-span-4"></div>
      </div>
    </div>
  );
}
