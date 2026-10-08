import type { Metadata } from "next";
import { fetchCustomersWithStats } from "@/lib/data";
import CustomersTable from "./_components/customers-table";

export const metadata: Metadata = {
  title: "Customers | Rill POS"
};

export default async function CustomersPage() {
  const customers = await fetchCustomersWithStats();

  return (
    <div className="w-full max-w-6xl mx-auto py-2 md:py-4 px-2 sm:px-4 space-y-6">
      <CustomersTable initialCustomers={customers} />
    </div>
  );
}
