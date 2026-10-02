import type { Metadata } from "next";
import { fetchInventory, fetchPosDashboardData } from "@/lib/data";
import { InventoryMetricsRibbon } from "@/components/inventory/inventory-metrics-ribbon";
import { InventoryView } from "@/components/inventory/inventory-view";

export const metadata: Metadata = {
  title: "Inventory | Rill POS",
  description:
    "Live physical stock inventory, automatic POS deductions, and restock audits."
};

export default async function InventoryPage() {
  const [inventory, posMetrics] = await Promise.all([
    fetchInventory(),
    fetchPosDashboardData()
  ]);

  return (
    <main className="w-full p-4 md:p-6 lg:p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-neutral-200 pb-4">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-neutral-900 uppercase">
            Stock Inventory
          </h1>
        </div>
      </div>

      {/* Top 3-Card Operational KPI Ribbon */}
      <InventoryMetricsRibbon items={inventory} posMetrics={posMetrics} />

      {/* Product Stock Cards Grid & Controls */}
      <InventoryView items={inventory} />
    </main>
  );
}
