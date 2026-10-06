import type { Metadata } from "next";
import { fetchStationPricing } from "@/lib/data";
import PricingTable from "./_components/pricing_table";

export const metadata: Metadata = {
  title: "Settings | Rill POS"
};

export default async function SettingsPage() {
  const initialPricing = await fetchStationPricing();

  return (
    <main className="w-full p-4 md:p-6 lg:p-6 space-y-6">
      <PricingTable initialPricing={initialPricing} />
    </main>
  );
}
