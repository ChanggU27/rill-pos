"use client";

import { useState, useMemo, useEffect } from "react";
import type { CustomerWithStats } from "@/lib/definitions";
import AddCustomerModal from "@/components/customers/modals/add-customer-modal";
import EditCustomerModal from "@/components/customers/modals/edit-customer-modal";
import DeleteCustomerModal from "@/components/customers/modals/delete-customer-modal";
import { CustomerTableRow } from "./table/customer-table-row";
import { CustomerCard } from "./table/customer-card";
import { CustomerPagination } from "./table/customer-pagination";
import { Button } from "@/components/ui/button";
import {
  MagnifyingGlassIcon,
  UserPlusIcon,
  CheckCircleIcon,
  XMarkIcon,
  ArrowsUpDownIcon,
} from "@heroicons/react/24/outline";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubTrigger,
  DropdownMenuSubContent,
} from "@/components/ui/dropdown-menu";

interface CustomersTableProps {
  initialCustomers: CustomerWithStats[];
}

export default function CustomersTable({
  initialCustomers,
}: CustomersTableProps) {
  const [prevInitial, setPrevInitial] = useState(initialCustomers);
  const [customers, setCustomers] =
    useState<CustomerWithStats[]>(initialCustomers);

  // Sync state cleanly when initialCustomers updates from server revalidation
  if (initialCustomers !== prevInitial) {
    setPrevInitial(initialCustomers);
    setCustomers(initialCustomers);
  }

  const [searchTerm, setSearchTerm] = useState("");
  const [sortOption, setSortOption] = useState<
    | "name-asc"
    | "name-desc"
    | "orders-desc"
    | "spent-desc"
    | "recent-order"
    | "newest"
  >("name-asc");
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingCustomer, setEditingCustomer] =
    useState<CustomerWithStats | null>(null);
  const [deletingCustomer, setDeletingCustomer] =
    useState<CustomerWithStats | null>(null);
  const [successBanner, setSuccessBanner] = useState<string | null>(null);

  // Auto-dismiss banner after 4 seconds
  useEffect(() => {
    if (!successBanner) return;
    const timer = setTimeout(() => {
      setSuccessBanner(null);
    }, 4000);
    return () => clearTimeout(timer);
  }, [successBanner]);

  // Pagination states
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(8);

  // Handle live search
  const handleSearchChange = (val: string) => {
    setSearchTerm(val);
    setCurrentPage(1);
  };

  // Filter customers across name, phone, and delivery address
  const filteredCustomers = useMemo(() => {
    const term = searchTerm.toLowerCase().trim();

    // 1. Filter by search query
    const result = term
      ? customers.filter(
          (c) =>
            c.name?.toLowerCase().includes(term) ||
            c.phone?.toLowerCase().includes(term) ||
            c.address?.toLowerCase().includes(term),
        )
      : [...customers];

    // 2. Sort Results
    return result.sort((a, b) => {
      switch (sortOption) {
        case "name-asc":
          return (a.name || "").localeCompare(b.name || "");
        case "name-desc":
          return (b.name || "").localeCompare(a.name || "");
        case "orders-desc":
          return (Number(b.total_orders) || 0) - (Number(a.total_orders) || 0);
        case "spent-desc":
          return (Number(b.total_spent) || 0) - (Number(a.total_spent) || 0);
        case "recent-order": {
          const timeB = b.last_order_date
            ? new Date(b.last_order_date).getTime()
            : 0;
          const timeA = a.last_order_date
            ? new Date(a.last_order_date).getTime()
            : 0;
          return timeB - timeA;
        }
        case "newest": {
          const timeB = b.created_at ? new Date(b.created_at).getTime() : 0;
          const timeA = a.created_at ? new Date(a.created_at).getTime() : 0;
          return timeB - timeA;
        }
        default:
          return 0;
      }
    });
  }, [customers, searchTerm, sortOption]);

  // Pagination calculations
  const totalPages = Math.max(
    1,
    Math.ceil(filteredCustomers.length / pageSize),
  );
  const startIndex = (currentPage - 1) * pageSize;
  const endIndex = Math.min(startIndex + pageSize, filteredCustomers.length);
  const paginatedCustomers = filteredCustomers.slice(startIndex, endIndex);

  return (
    <div className="space-y-4">
      {/* Floating Toast Notification */}
      {successBanner && (
        <div className="fixed top-6 left-1/2 -translate-x-1/2 z-50 flex items-center justify-between gap-3 rounded-xl bg-emerald-50 border border-emerald-300 px-5 py-3 text-emerald-950 shadow-xl shadow-emerald-950/10 transition-all animate-in fade-in slide-in-from-top-4 duration-300 max-w-md w-[90vw] sm:w-auto min-w-[300px]">
          <div className="flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-emerald-100 border border-emerald-200 text-emerald-700 shrink-0">
              <CheckCircleIcon className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs font-bold text-emerald-950">
                Action Completed Successfully
              </p>
              <p className="text-xs text-emerald-800 mt-0.5">{successBanner}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setSuccessBanner(null)}
            className="text-emerald-700 hover:text-emerald-950 hover:bg-emerald-100/60 p-1.5 rounded-lg transition-colors cursor-pointer ml-2"
            aria-label="Dismiss notification"
          >
            <XMarkIcon className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Header & Action Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between border-b pb-2">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-neutral-900 uppercase">
            Customer Directory
          </h1>
        </div>
      </div>

      {/* Search, Sort, and Overall Count Ribbon */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-2.5">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 flex-1">
          {/* Search Bar */}
          <div className="relative flex-1 md:max-w-xs">
            <MagnifyingGlassIcon className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-neutral-400" />
            <input
              type="text"
              placeholder="Search name, phone, or address..."
              value={searchTerm}
              onChange={(e) => handleSearchChange(e.target.value)}
              className="w-full pl-9 pr-4 py-2 text-sm bg-white border border-neutral-300 rounded-lg focus:outline-none focus:border-neutral-900 focus:ring-2 focus:ring-neutral-900/10 placeholder:text-neutral-400 shadow-xs transition-colors"
            />
          </div>

          <Button
            onClick={() => setIsAddModalOpen(true)}
            className="bg-neutral-900 hover:bg-neutral-800 text-white flex items-center justify-center gap-2 w-full sm:w-auto cursor-pointer rounded-lg text-xs font-semibold px-4 py-2.5 sm:py-2"
          >
            <UserPlusIcon className="h-4 w-4" />
            <span>Add Customer</span>
          </Button>

          <div className="relative shrink-0">
            {/* Shadcn DropdownMenu with Activity & Stats Submenu */}
            <DropdownMenu>
              <DropdownMenuTrigger
                render={
                  <button
                    type="button"
                    className="flex items-center gap-2 h-[38px] rounded-lg border border-neutral-300 bg-white px-3 text-xs font-semibold text-neutral-800 hover:bg-neutral-50 shadow-xs cursor-pointer transition-colors focus:outline-none focus:ring-2 focus:ring-neutral-900/10"
                  >
                    <ArrowsUpDownIcon className="h-3.5 w-3.5 text-neutral-500 shrink-0" />
                    <span className="whitespace-nowrap">
                      Sort: {sortOption === "name-asc" && "Name (A–Z)"}
                      {sortOption === "name-desc" && "Name (Z–A)"}
                      {sortOption === "orders-desc" && "Most Orders"}
                      {sortOption === "spent-desc" && "Highest Spent"}
                      {sortOption === "recent-order" && "Recent Active"}
                      {sortOption === "newest" && "Newest Added"}
                    </span>
                  </button>
                }
              />

              <DropdownMenuContent className="min-w-[190px]">
                <DropdownMenuGroup>
                  <DropdownMenuItem
                    onClick={() => {
                      setSortOption("name-asc");
                      setCurrentPage(1);
                    }}
                    className={
                      sortOption === "name-asc"
                        ? "font-bold bg-neutral-100"
                        : ""
                    }
                  >
                    <span>Name (A → Z)</span>
                    {sortOption === "name-asc" && (
                      <span className="ml-auto font-bold">✓</span>
                    )}
                  </DropdownMenuItem>

                  <DropdownMenuItem
                    onClick={() => {
                      setSortOption("name-desc");
                      setCurrentPage(1);
                    }}
                    className={
                      sortOption === "name-desc"
                        ? "font-bold bg-neutral-100"
                        : ""
                    }
                  >
                    <span>Name (Z → A)</span>
                    {sortOption === "name-desc" && (
                      <span className="ml-auto font-bold">✓</span>
                    )}
                  </DropdownMenuItem>

                  <DropdownMenuSeparator />

                  {/* Submenu for Orders and Spending metrics */}
                  <DropdownMenuSub>
                    <DropdownMenuSubTrigger>
                      <span>Activity & Stats</span>
                    </DropdownMenuSubTrigger>
                    <DropdownMenuSubContent className="min-w-[170px]">
                      <DropdownMenuItem
                        onClick={() => {
                          setSortOption("orders-desc");
                          setCurrentPage(1);
                        }}
                        className={
                          sortOption === "orders-desc"
                            ? "font-bold bg-neutral-100"
                            : ""
                        }
                      >
                        <span>Most Orders</span>
                        {sortOption === "orders-desc" && (
                          <span className="ml-auto font-bold">✓</span>
                        )}
                      </DropdownMenuItem>

                      <DropdownMenuItem
                        onClick={() => {
                          setSortOption("spent-desc");
                          setCurrentPage(1);
                        }}
                        className={
                          sortOption === "spent-desc"
                            ? "font-bold bg-neutral-100"
                            : ""
                        }
                      >
                        <span>Highest Spent</span>
                        {sortOption === "spent-desc" && (
                          <span className="ml-auto font-bold">✓</span>
                        )}
                      </DropdownMenuItem>

                      <DropdownMenuItem
                        onClick={() => {
                          setSortOption("recent-order");
                          setCurrentPage(1);
                        }}
                        className={
                          sortOption === "recent-order"
                            ? "font-bold bg-neutral-100"
                            : ""
                        }
                      >
                        <span>Recent Orders</span>
                        {sortOption === "recent-order" && (
                          <span className="ml-auto font-bold">✓</span>
                        )}
                      </DropdownMenuItem>
                    </DropdownMenuSubContent>
                  </DropdownMenuSub>

                  <DropdownMenuSeparator />

                  <DropdownMenuItem
                    onClick={() => {
                      setSortOption("newest");
                      setCurrentPage(1);
                    }}
                    className={
                      sortOption === "newest" ? "font-bold bg-neutral-100" : ""
                    }
                  >
                    <span>Newest Added</span>
                    {sortOption === "newest" && (
                      <span className="ml-auto font-bold">✓</span>
                    )}
                  </DropdownMenuItem>
                </DropdownMenuGroup>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>

        {/* Total Registered */}
        <div className="text-xs font-medium text-neutral-500 flex justify-between md:justify-end items-center px-0.5 shrink-0">
          <span>
            Total Registered:{" "}
            <strong className="text-neutral-900 font-semibold font-mono">
              {filteredCustomers.length}
            </strong>
          </span>
        </div>
      </div>

      {/* Main Table Card */}
      <div className="rounded-lg border border-neutral-300 bg-white overflow-hidden shadow-xs">
        {filteredCustomers.length === 0 ? (
          <div className="p-8 sm:p-12 text-center">
            <div className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-neutral-100 text-neutral-400 mb-3 border border-neutral-200">
              <MagnifyingGlassIcon className="h-6 w-6" />
            </div>
            <h3 className="text-sm font-semibold text-neutral-900">
              No customers found
            </h3>
            <p className="text-xs text-neutral-500 mt-1 max-w-sm mx-auto">
              {searchTerm
                ? `No customers match "${searchTerm}". Try a different keyword or check spelling.`
                : "No customers registered yet. Click 'Add Customer' to create your first client profile."}
            </p>
          </div>
        ) : (
          <>
            {/* Mobile Card List (Hidden on Tablet / Desktop) */}
            <div className="md:hidden divide-y divide-neutral-200">
              {paginatedCustomers.map((customer) => (
                <CustomerCard
                  key={customer.id}
                  customer={customer}
                  onEdit={setEditingCustomer}
                  onDelete={setDeletingCustomer}
                />
              ))}
            </div>

            {/* Desktop / Tablet Table View (Hidden on Mobile) */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-neutral-200 bg-neutral-50/75 text-[11px] font-semibold uppercase tracking-wider">
                    <th className="py-3 px-4">Customer</th>
                    <th className="py-3 px-4">Contact</th>
                    <th className="py-3 px-4">Delivery Address</th>
                    <th className="py-3 px-4 text-center">Total Orders</th>
                    <th className="py-3 px-4 text-right">Lifetime Spend</th>
                    <th className="py-3 px-4 text-right">Last Delivery</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100 text-sm">
                  {paginatedCustomers.map((customer) => (
                    <CustomerTableRow
                      key={customer.id}
                      customer={customer}
                      onEdit={setEditingCustomer}
                      onDelete={setDeletingCustomer}
                    />
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination & Rows-Per-Page Footer */}
            <CustomerPagination
              currentPage={currentPage}
              totalPages={totalPages}
              pageSize={pageSize}
              startIndex={startIndex}
              endIndex={endIndex}
              totalRecords={filteredCustomers.length}
              onPageChange={setCurrentPage}
              onPageSizeChange={setPageSize}
            />
          </>
        )}
      </div>

      {/* Add Customer Modal */}
      <AddCustomerModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onCustomerCreated={(customer) => {
          setSuccessBanner(`Customer "${customer.name}" created successfully.`);
          setCustomers((prev) => [
            {
              id: customer.id,
              name: customer.name,
              phone: "phone" in customer ? String(customer.phone) : "",
              address: "address" in customer ? String(customer.address) : "",
              created_at: new Date().toISOString(),
              total_orders: 0,
              total_spent: 0,
              last_order_date: null,
            },
            ...prev,
          ]);
        }}
      />

      {/* Edit Customer Modal */}
      {editingCustomer && (
        <EditCustomerModal
          key={editingCustomer.id}
          customer={editingCustomer}
          isOpen={true}
          onClose={() => setEditingCustomer(null)}
          onCustomerUpdated={(updated) => {
            setSuccessBanner(
              `Customer "${updated.name}" updated successfully.`,
            );
            setCustomers((prev) =>
              prev.map((c) => (c.id === updated.id ? { ...c, ...updated } : c)),
            );
          }}
        />
      )}

      {/* Delete Customer Modal (Admin PIN Protected) */}
      {deletingCustomer && (
        <DeleteCustomerModal
          customer={deletingCustomer}
          isOpen={true}
          onClose={() => setDeletingCustomer(null)}
          onCustomerDeleted={(deletedId) => {
            setSuccessBanner(
              `Customer "${deletingCustomer.name}" deleted successfully.`,
            );
            setCustomers((prev) => prev.filter((c) => c.id !== deletedId));
          }}
        />
      )}
    </div>
  );
}
