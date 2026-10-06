import { fetchLedgerOrders } from "@/lib/data";
import OrdersLedger from "./_components/orders-ledger-view";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Orders Ledger | Rill POS"
};

export default async function OrdersPage() {
  const orders = await fetchLedgerOrders();
  return (
    <main className="w-full p-4 md:p-6 lg:p-6 space-y-6">
      <OrdersLedger initialOrders={orders} />
    </main>
  );
}
