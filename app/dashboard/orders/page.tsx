import { fetchLedgerOrders } from "@/lib/data";
import OrdersLedger from "@/components/orders/orders-ledger-view";

import { Suspense } from "react";

export default async function OrdersPage() {
  const orders = await fetchLedgerOrders();
  return (
    <main className="w-full p-4 md:p-6 lg:p-8 space-y-6">
      <Suspense
        fallback={
          <div className="w-full h-96 flex items-center justify-center">
            <div className="w-8 h-8 border-4 border-neutral-200 border-t-neutral-900 rounded-full animate-spin"></div>
          </div>
        }
      >
        <OrdersLedger initialOrders={orders} />
      </Suspense>
    </main>
  );
}
