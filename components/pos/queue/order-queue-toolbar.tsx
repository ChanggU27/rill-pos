import { useState } from "react";
import type { Order } from "@/lib/definitions";
import type { DateRange } from "react-day-picker";
import {
  CalendarIcon,
  MagnifyingGlassIcon,
  XMarkIcon,
} from "@heroicons/react/24/outline";
import { OrderRevenueCalendar } from "../shared/order-revenue-calendar";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export type QueueTab = "all" | "pending" | "completed";

interface OrderQueueToolbarProps {
  orders: Order[];
  activeTab: QueueTab;
  onTabChange: (tab: QueueTab) => void;
  allCount: number;
  pendingCount: number;
  completedCount: number;
  dateRange?: DateRange;
  onDateRangeChange: (range?: DateRange) => void;
  searchQuery: string;
  onSearchChange: (query: string) => void;
}

export function OrderQueueToolbar({
  orders,
  activeTab,
  onTabChange,
  allCount,
  pendingCount,
  completedCount,
  dateRange,
  onDateRangeChange,
  searchQuery,
  onSearchChange,
}: OrderQueueToolbarProps) {
  const [isCalendarOpen, setIsCalendarOpen] = useState(false);

  const isToday = (date?: Date) => {
    if (!date) return false;
    const now = new Date();
    return (
      date.getFullYear() === now.getFullYear() &&
      date.getMonth() === now.getMonth() &&
      date.getDate() === now.getDate()
    );
  };

  const getRangeLabel = () => {
    if (!dateRange?.from) return "All Time";

    const isTodaySingle =
      isToday(dateRange.from) && (!dateRange.to || isToday(dateRange.to));
    if (isTodaySingle) return "Today";

    const fromStr = dateRange.from.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
    });

    if (
      !dateRange.to ||
      dateRange.from.toDateString() === dateRange.to.toDateString()
    ) {
      return fromStr;
    }

    const toStr = dateRange.to.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
    });

    return `${fromStr} – ${toStr}`;
  };

  return (
    <>
      <div className="flex flex-col gap-2.5 border-b border-neutral-200 bg-white px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
        {/* Left: Title & Filter Tabs */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="inline-flex items-center gap-2 font-medium text-sm text-neutral-900">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
            </span>
            <span>Order Queue</span>
          </div>

          {/* Segmented Filter Pills */}
          <div className="inline-flex items-center rounded-lg border border-neutral-200 p-0.5 bg-neutral-100 text-xs">
            {/* All */}
            <button
              type="button"
              onClick={() => onTabChange("all")}
              className={`px-2.5 py-1 rounded-md font-medium transition-colors border flex items-center gap-1.5 cursor-pointer ${
                activeTab === "all"
                  ? "bg-white text-neutral-900 shadow-xs border-neutral-200/80 font-semibold"
                  : "border-transparent text-neutral-500 hover:text-neutral-900"
              }`}
            >
              <span>All</span>
              <span className="inline-flex items-center justify-center rounded-full text-[9px] px-1 h-3.5 min-w-[14px] font-bold bg-neutral-900 text-white">
                {allCount}
              </span>
            </button>

            {/* Pending */}
            <button
              type="button"
              onClick={() => onTabChange("pending")}
              className={`px-2.5 py-1 rounded-md font-medium transition-colors border flex items-center gap-1.5 cursor-pointer ${
                activeTab === "pending"
                  ? "bg-white text-neutral-900 shadow-xs border-neutral-200/80 font-semibold"
                  : "border-transparent text-neutral-500 hover:text-neutral-900"
              }`}
            >
              <span>Pending</span>
              {pendingCount > 0 && (
                <span className="inline-flex items-center justify-center rounded-full text-[9px] px-1 h-3.5 min-w-[14px] font-bold bg-amber-500 text-white">
                  {pendingCount}
                </span>
              )}
            </button>

            {/* Completed */}
            <button
              type="button"
              onClick={() => onTabChange("completed")}
              className={`px-2.5 py-1 rounded-md font-medium transition-colors border flex items-center gap-1.5 cursor-pointer ${
                activeTab === "completed"
                  ? "bg-white text-neutral-900 shadow-xs border-neutral-200/80 font-semibold"
                  : "border-transparent text-neutral-500 hover:text-neutral-900"
              }`}
            >
              <span>Completed</span>
              {completedCount > 0 && (
                <span className="inline-flex items-center justify-center rounded-full text-[9px] px-1 h-3.5 min-w-[14px] font-bold bg-emerald-600 text-white">
                  {completedCount}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Right: Calendar Trigger & Search Bar */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setIsCalendarOpen(true)}
            className="inline-flex h-7 items-center gap-1.5 rounded-lg border border-neutral-300 bg-white px-2.5 text-xs text-neutral-700 hover:bg-neutral-50 focus:outline-none focus:border-neutral-500 font-mono transition-colors cursor-pointer"
          >
            <CalendarIcon className="h-3.5 w-3.5 text-neutral-500" />
            <span>{getRangeLabel()}</span>
          </button>

          {dateRange?.from && !isToday(dateRange.from) && (
            <button
              type="button"
              onClick={() =>
                onDateRangeChange({ from: new Date(), to: new Date() })
              }
              title="Return to Today"
              className="p-1 text-neutral-400 hover:text-neutral-700 rounded transition-colors cursor-pointer"
            >
              <XMarkIcon className="w-3.5 h-3.5" />
            </button>
          )}

          <div className="relative">
            <MagnifyingGlassIcon className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-neutral-400" />
            <input
              type="text"
              placeholder="Search orders..."
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              className="h-7 w-36 rounded-lg border border-neutral-300 bg-white pl-8 pr-2.5 text-xs focus:outline-none focus:border-neutral-500 shadow-2xs"
            />
          </div>
        </div>
      </div>

      {/* Calendar Dialog Modal */}
      <Dialog open={isCalendarOpen} onOpenChange={setIsCalendarOpen}>
        <DialogContent className="w-[calc(100vw-1.5rem)] sm:w-[460px] max-w-lg p-3.5 sm:p-5">
          <DialogHeader className="gap-1 pb-1">
            <DialogTitle className="text-sm font-medium text-neutral-900">
              Order Calendar & Daily Revenue
            </DialogTitle>
            <DialogDescription className="text-xs text-neutral-500">
              Select a date to inspect orders and daily revenue.
            </DialogDescription>
          </DialogHeader>
          <OrderRevenueCalendar
            orders={orders}
            dateRange={dateRange}
            onSelectRange={(range) => {
              onDateRangeChange(range);
            }}
          />
        </DialogContent>
      </Dialog>
    </>
  );
}
