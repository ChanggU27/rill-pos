"use client";

import { useState, useEffect, useRef } from "react";
import type { Order } from "@/lib/definitions";
import type { DateRange } from "react-day-picker";
import { AuthPinModal } from "./modals/auth-pin-modal";
import OrderDetailsModal from "./modals/order-details-modal";
import { OrderQueueToolbar, type QueueTab } from "./queue/order-queue-toolbar";
import { OrderQueueCard } from "./queue/active-order-card";

interface OrderQueueProps {
  orders: Order[];
}

export default function OrderQueue({ orders }: OrderQueueProps) {
  const [modal, setModal] = useState<{
    isOpen: boolean;
    action: "cancel" | "undo";
    orderId: string;
    customerName: string;
    amount: number;
  } | null>(null);

  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [activeTab, setActiveTab] = useState<QueueTab>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [dateRange, setDateRange] = useState<DateRange | undefined>(() => ({
    from: new Date(),
    to: new Date()
  }));

  const currentDayRef = useRef(new Date().toDateString());
  const [historicalOrders, setHistoricalOrders] = useState<Order[] | null>(null);
  const [isLoadingHistory, setIsLoadingHistory] = useState(false);

  // Fetch actual orders from the database whenever a past date is selected
  useEffect(() => {
    if (!dateRange?.from) {
      setHistoricalOrders(null);
      return;
    }
    const from = new Date(dateRange.from);
    const to = new Date(dateRange.to || dateRange.from);
    const now = new Date();
    const isToday =
      from.getDate() === now.getDate() &&
      from.getMonth() === now.getMonth() &&
      from.getFullYear() === now.getFullYear() &&
      to.getDate() === now.getDate() &&
      to.getMonth() === now.getMonth() &&
      to.getFullYear() === now.getFullYear();

    // If viewing today, use the live active orders queue
    if (isToday) {
      setHistoricalOrders(null);
      return;
    }
    // Past date selected: fetch the exact orders for this date
    setIsLoadingHistory(true);
    const start = new Date(from);
    start.setHours(0, 0, 0, 0);
    const end = new Date(to);
    end.setHours(23, 59, 59, 999);
    fetch(`/api/orders/historical?start=${start.toISOString()}&end=${end.toISOString()}`)
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => {
        setHistoricalOrders(data);
      })
      .catch((err) => {
        console.error("Failed to load historical queue orders", err);
      })
      .finally(() => {
        setIsLoadingHistory(false);
      });
  }, [dateRange]);


  // Automatically reset to the new day at 12 midnight
  useEffect(() => {
    const checkAndResetForNewDay = () => {
      const todayStr = new Date().toDateString();

      if (currentDayRef.current !== todayStr) {
        currentDayRef.current = todayStr;
        setDateRange({ from: new Date(), to: new Date() });
      }
    };

    const interval = setInterval(checkAndResetForNewDay, 60 * 1000);
    window.addEventListener("focus", checkAndResetForNewDay);

    return () => {
      clearInterval(interval);
      window.removeEventListener("focus", checkAndResetForNewDay);
    };
  }, []);

  // 1. Filter non-cancelled orders within selected date range
  const activeOrders = historicalOrders ?? orders;
  const dateOrders = activeOrders.filter((order) => {
    if (order.status === "cancelled") return false;

    if (dateRange?.from) {
      const orderDate = new Date(order.created_at);

      const start = new Date(dateRange.from);
      start.setHours(0, 0, 0, 0);

      const end = new Date(dateRange.to || dateRange.from);
      end.setHours(23, 59, 59, 999);

      if (orderDate < start || orderDate > end) return false;
    }

    return true;
  });

  // 2. Count for each tab on this date
  const allCount = dateOrders.length;
  const pendingCount = dateOrders.filter(
    (o) => o.payment_status === "unpaid"
  ).length;
  const completedCount = dateOrders.filter(
    (o) => o.payment_status === "paid"
  ).length;

  // 3. Apply active tab & search query filters
  const filteredOrders = dateOrders.filter((order) => {
    if (activeTab === "pending" && order.payment_status !== "unpaid")
      return false;
    if (activeTab === "completed" && order.payment_status !== "paid")
      return false;

    if (searchQuery.trim() !== "") {
      const q = searchQuery.toLowerCase().trim();
      const nameMatch = order.customer_name?.toLowerCase().includes(q);
      const phoneMatch = order.customer_phone?.toLowerCase().includes(q);
      const addressMatch = order.customer_address?.toLowerCase().includes(q);
      return nameMatch || phoneMatch || addressMatch;
    }

    return true;
  });

  const displayOrders = filteredOrders.slice(0, 100);

  return (
    <div className="rounded-xl border border-neutral-300 bg-white shadow-xs flex flex-col h-[420px] sm:h-[480px] lg:h-[calc(100vh-140px)] overflow-hidden">
      {/* 1. Header Toolbar with Status Tabs & Calendar Range */}
      <OrderQueueToolbar
        orders={orders}
        activeTab={activeTab}
        onTabChange={setActiveTab}
        allCount={allCount}
        pendingCount={pendingCount}
        completedCount={completedCount}
        dateRange={dateRange}
        onDateRangeChange={setDateRange}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
      />

      {/* 2. Scrollable Queue Item List */}
      <div className="relative flex-1 min-h-0 flex flex-col">
        {/* Top Fade */}
        <div className="pointer-events-none absolute top-0 left-0 right-0 h-4 bg-gradient-to-b from-white to-transparent z-10" />
        <div className="divide-y divide-neutral-200 text-xs flex-1 min-h-0 overflow-y-auto">
          {filteredOrders.length === 0 ? (
            <div className="p-8 text-center text-sm text-neutral-500">
              {searchQuery.trim() || activeTab !== "all"
                ? "No orders match your search or filter."
                : "No active orders in queue."}
            </div>
          ) : (
            <>
              {/* Inform the user if the limit was hit */}
              {filteredOrders.length > 100 && (
                <div className="text-center py-6 px-4 bg-neutral-50/50 text-xs text-neutral-500 font-medium">
                  Showing latest 100 orders. To view all {filteredOrders.length}{" "}
                  records, please use the Orders Ledger.
                </div>
              )}

              {displayOrders.map((order) => (
                <OrderQueueCard
                  key={order.id}
                  order={order}
                  onSelect={setSelectedOrder}
                  onCancel={(cancelledOrder) =>
                    setModal({
                      isOpen: true,
                      action: "cancel",
                      orderId: cancelledOrder.id,
                      customerName: cancelledOrder.customer_name || "Customer",
                      amount: cancelledOrder.total_amount
                    })
                  }
                  onUndo={(undoOrder) =>
                    setModal({
                      isOpen: true,
                      action: "undo",
                      orderId: undoOrder.id,
                      customerName: undoOrder.customer_name || "Customer",
                      amount: undoOrder.total_amount
                    })
                  }
                />
              ))}
            </>
          )}
        </div>

        {/* Bottom Fade */}
        <div className="pointer-events-none absolute bottom-0 left-0 right-0 h-10 bg-gradient-to-t from-white to-transparent z-10" />
      </div>

      {/* 3. Action Security PIN Modal */}
      {modal && (
        <AuthPinModal
          isOpen={modal.isOpen}
          onClose={() => setModal(null)}
          action={modal.action}
          orderId={modal.orderId}
          customerName={modal.customerName}
          amount={modal.amount}
        />
      )}

      {/* 4. Order Details Modal */}
      <OrderDetailsModal
        order={selectedOrder}
        isOpen={!!selectedOrder}
        onClose={() => setSelectedOrder(null)}
      />
    </div>
  );
}
