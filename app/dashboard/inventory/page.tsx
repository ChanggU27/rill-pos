import type { Metadata } from "next";
import { fetchInventory, fetchPosDashboardData } from "@/lib/data";
import { InventoryMetricsRibbon } from "./_components/inventory-metrics-ribbon";
import { InventoryView } from "./_components/inventory-view";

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
    <div className="w-full max-w-6xl mx-auto py-2 md:py-4 px-2 sm:px-4 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-neutral-200 pb-3">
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
    </div>
  );
}
