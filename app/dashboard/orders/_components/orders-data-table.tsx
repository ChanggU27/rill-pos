"use client";

import { useState, useMemo } from "react";
import type { Order } from "@/lib/definitions";
import type {
  PaymentStatusFilter,
  PaymentMethodFilter
} from "./orders-ledger-view";
import {
  MagnifyingGlassIcon,
  ChevronDownIcon
} from "@heroicons/react/24/outline";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem
} from "@/components/ui/dropdown-menu";
import { OrderTableRow } from "./table/order-row";
import { OrderCard } from "./table/mobile-order-card";
import { OrderPagination } from "./table/order-pagination";
import OrderDetailsModal from "@/app/dashboard/(overview)/_components/modals/order-details-modal";

interface OrdersTableProps {
  orders: Order[];
}

export default function OrdersTable({ orders }: OrdersTableProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilterState] =
    useState<PaymentStatusFilter>("all");
  const [methodFilter, setMethodFilterState] =
    useState<PaymentMethodFilter>("all");
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSizeState] = useState(10);

  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  const handleSearch = (term: string) => {
    setSearchTerm(term);
    setCurrentPage(1);
  };

  const setStatusFilter = (val: PaymentStatusFilter) => {
    setStatusFilterState(val);
    setCurrentPage(1);
  };

  const setMethodFilter = (val: PaymentMethodFilter) => {
    setMethodFilterState(val);
    setCurrentPage(1);
  };

  const setPageSize = (val: number) => {
    setPageSizeState(val);
    setCurrentPage(1);
  };

  // Filter orders by search term, payment status, and payment method
  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      if (statusFilter !== "all" && order.payment_status !== statusFilter) {
        return false;
      }
      if (methodFilter !== "all" && order.payment_method !== methodFilter) {
        return false;
      }
      if (searchTerm.trim() !== "") {
        const q = searchTerm.toLowerCase();
        const matchesName = order.customer_name?.toLowerCase().includes(q);
        const matchesPhone = order.customer_phone?.toLowerCase().includes(q);
        const matchesId = order.id?.toLowerCase().includes(q);
        if (!matchesName && !matchesPhone && !matchesId) return false;
      }
      return true;
    });
  }, [orders, statusFilter, methodFilter, searchTerm]);

  const totalPages = Math.ceil(filteredOrders.length / pageSize) || 1;
  const startIndex = (currentPage - 1) * pageSize;
  const endIndex = Math.min(startIndex + pageSize, filteredOrders.length);

  const paginatedOrders = useMemo(() => {
    return filteredOrders.slice(startIndex, startIndex + pageSize);
  }, [filteredOrders, startIndex, pageSize]);

  return (
    <div className="bg-white rounded-lg border border-neutral-200 shadow-xs overflow-hidden h-full flex flex-col justify-between">
      {/* 1. Header & Toolbar */}
      <div className="border-b border-neutral-200 bg-white shrink-0">
        <div className="flex items-center justify-between px-5 pt-5 pb-3 border-b border-neutral-100">
          <div className="flex flex-col items-start gap-1">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-neutral-900">
              Order History
            </h2>
            <p className="text-[11px] text-neutral-500">
              Recent station orders &amp; transactions
            </p>
          </div>
          <span className="text-[10px] font-mono font-medium text-neutral-600 bg-neutral-100 px-2 py-0.5 rounded border border-neutral-200">
            {filteredOrders.length}{" "}
            {filteredOrders.length === 1 ? "record" : "records"}
          </span>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5 px-5 py-2.5 bg-neutral-50/60">
          <div className="relative flex-1 max-w-md">
            <MagnifyingGlassIcon className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => handleSearch(e.target.value)}
              placeholder="Search customer, phone, or order ID..."
              className="w-full pl-9 pr-4 py-1.5 text-xs bg-white border border-neutral-300 rounded-md focus:outline-none focus:border-neutral-900 focus:ring-1 focus:ring-neutral-900 shadow-xs placeholder:text-neutral-400 transition-colors"
            />
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {/* Payment Status Dropdown */}
            <DropdownMenu>
              <DropdownMenuTrigger
                render={
                  <button
                    type="button"
                    className="flex items-center gap-1.5 h-[34px] rounded-md border border-neutral-300 bg-white px-2.5 text-xs font-medium text-neutral-800 hover:bg-neutral-50 shadow-xs cursor-pointer transition-colors focus:outline-none focus:ring-1 focus:ring-neutral-900"
                  >
                    <span>
                      Status:{" "}
                      {statusFilter === "all"
                        ? "All"
                        : statusFilter === "paid"
                          ? "Paid"
                          : "Unpaid"}
                    </span>
                    <ChevronDownIcon className="h-3.5 w-3.5 text-neutral-400" />
                  </button>
                }
              />
              <DropdownMenuContent className="min-w-[130px]">
                <DropdownMenuItem
                  onClick={() => {
                    setStatusFilter("all");
                  }}
                  className={
                    statusFilter === "all" ? "font-bold bg-neutral-100" : ""
                  }
                >
                  <span>All Statuses</span>
                  {statusFilter === "all" && (
                    <span className="ml-auto font-bold">✓</span>
                  )}
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => {
                    setStatusFilter("paid");
                  }}
                  className={
                    statusFilter === "paid" ? "font-bold bg-neutral-100" : ""
                  }
                >
                  <span>Paid Only</span>
                  {statusFilter === "paid" && (
                    <span className="ml-auto font-bold">✓</span>
                  )}
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => {
                    setStatusFilter("unpaid");
                  }}
                  className={
                    statusFilter === "unpaid" ? "font-bold bg-neutral-100" : ""
                  }
                >
                  <span>Unpaid</span>
                  {statusFilter === "unpaid" && (
                    <span className="ml-auto font-bold">✓</span>
                  )}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            {/* Payment Channel Dropdown */}
            <DropdownMenu>
              <DropdownMenuTrigger
                render={
                  <button
                    type="button"
                    className="flex items-center gap-1.5 h-[34px] rounded-md border border-neutral-300 bg-white px-2.5 text-xs font-medium text-neutral-800 hover:bg-neutral-50 shadow-xs cursor-pointer transition-colors focus:outline-none focus:ring-1 focus:ring-neutral-900"
                  >
                    <span>
                      Channel:{" "}
                      {methodFilter === "all"
                        ? "All"
                        : methodFilter === "cash"
                          ? "Cash"
                          : "Online"}
                    </span>
                    <ChevronDownIcon className="h-3.5 w-3.5 text-neutral-400" />
                  </button>
                }
              />
              <DropdownMenuContent className="min-w-[140px]">
                <DropdownMenuItem
                  onClick={() => {
                    setMethodFilter("all");
                  }}
                  className={
                    methodFilter === "all" ? "font-bold bg-neutral-100" : ""
                  }
                >
                  <span>All Channels</span>
                  {methodFilter === "all" && (
                    <span className="ml-auto font-bold">✓</span>
                  )}
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => {
                    setMethodFilter("cash");
                  }}
                  className={
                    methodFilter === "cash" ? "font-bold bg-neutral-100" : ""
                  }
                >
                  <span>Cash</span>
                  {methodFilter === "cash" && (
                    <span className="ml-auto font-bold">✓</span>
                  )}
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => {
                    setMethodFilter("online");
                  }}
                  className={
                    methodFilter === "online" ? "font-bold bg-neutral-100" : ""
                  }
                >
                  <span>Online</span>
                  {methodFilter === "online" && (
                    <span className="ml-auto font-bold">✓</span>
                  )}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </div>

      {/* 2. Desktop Audit Table */}
      <div className="hidden md:block overflow-auto relative flex-1 min-h-0">
        <table className="w-full text-left text-xs">
          <thead className="sticky top-0 z-10 bg-neutral-50 font-semibold uppercase tracking-wider border-b border-neutral-200 text-neutral-600 text-[11px] shadow-2xs">
            <tr>
              <th className="py-3 px-4">Date & Time</th>
              <th className="py-3 px-4">Customer</th>
              <th className="py-3 px-4">Containers / Items</th>
              <th className="py-3 px-4 text-right">Amount</th>
              <th className="py-3 px-4 text-center">Channel</th>
              <th className="py-3 px-4 text-center">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-100">
            {paginatedOrders.length > 0 ? (
              paginatedOrders.map((order) => (
                <OrderTableRow
                  key={order.id}
                  order={order}
                  onSelect={setSelectedOrder}
                />
              ))
            ) : (
              <tr>
                <td
                  colSpan={6}
                  className="text-center py-10 text-neutral-400 text-xs"
                >
                  No orders found matching your search and filter criteria.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* 3. Mobile Card Stack */}
      <div className="md:hidden divide-y divide-neutral-100 overflow-y-auto max-h-[420px]">
        {paginatedOrders.length > 0 ? (
          paginatedOrders.map((order) => (
            <OrderCard
              key={order.id}
              order={order}
              onSelect={setSelectedOrder}
            />
          ))
        ) : (
          <div className="text-center py-8 text-neutral-400 text-xs">
            No orders found matching your filter criteria.
          </div>
        )}
      </div>

      {/* 4. Responsive Pagination Footer */}
      <OrderPagination
        currentPage={currentPage}
        totalPages={totalPages}
        pageSize={pageSize}
        totalOrders={filteredOrders.length}
        startIndex={startIndex}
        endIndex={endIndex}
        onPageChange={setCurrentPage}
        onPageSizeChange={(newSize) => {
          setPageSize(newSize);
          setCurrentPage(1);
        }}
      />

      {/* 5. Order Details Modal */}
      <OrderDetailsModal
        order={selectedOrder}
        isOpen={Boolean(selectedOrder)}
        onClose={() => setSelectedOrder(null)}
      />
    </div>
  );
}
