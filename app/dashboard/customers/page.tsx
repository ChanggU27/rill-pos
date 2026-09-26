import type { Metadata } from "next";
import { fetchCustomersWithStats } from "@/lib/data";
import CustomersTable from "@/components/customers/customers-table";

export const metadata: Metadata = {
  title: "Customers | AquaPOS",
};

export default async function CustomersPage() {
  const customers = await fetchCustomersWithStats();

  return (
    <main className="w-full p-4 md:p-6 lg:p-8 space-y-6">
      <CustomersTable initialCustomers={customers} />
    </main>
  );
}
