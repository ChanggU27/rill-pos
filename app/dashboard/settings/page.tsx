import type { Metadata } from "next";
import { fetchStationPricing } from "@/lib/data";
import PricingTable from "./_components/pricing_table";

export const metadata: Metadata = {
  title: "Settings | Rill POS"
};

export default async function SettingsPage() {
  const initialPricing = await fetchStationPricing();

  return (
    <div className="w-full max-w-6xl mx-auto py-2 md:py-4 px-2 sm:px-4 space-y-6">
      <PricingTable initialPricing={initialPricing} />
    </div>
  );
}
