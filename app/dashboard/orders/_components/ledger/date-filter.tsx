import { useState } from "react";
import type { Order } from "@/lib/definitions";
import type { DateFilter } from "../orders-ledger-view";
import type { DateRange } from "react-day-picker";
import CalendarIcon from "@heroicons/react/24/outline/CalendarIcon";
import XMarkIcon from "@heroicons/react/24/outline/XMarkIcon";
import { OrderRevenueCalendar } from "@/components/shared/order-revenue-calendar";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription
} from "@/components/ui/dialog";

interface DateFilterTabsProps {
  orders: Order[];
  dateFilter: DateFilter;
  customRange?: DateRange;
  onDateFilterChange: (filter: DateFilter) => void;
  onCustomRangeChange: (range?: DateRange) => void;
}

export function DateFilterTabs({
  orders,
  dateFilter,
  customRange,
  onDateFilterChange,
  onCustomRangeChange
}: DateFilterTabsProps) {
  const [isCalendarOpen, setIsCalendarOpen] = useState(false);

  return (
    <>
      <div className="contents">
        {/* Preset Tabs */}
        <div className="inline-flex items-center p-1 bg-neutral-100 rounded-lg border border-neutral-200 max-w-full overflow-x-auto">
          {(
            [
              { key: "today", label: "Today" },
              { key: "yesterday", label: "Yesterday" },
              { key: "7days", label: "7D" },
              { key: "30days", label: "30D" },
              { key: "thisYear", label: "365D" },
              { key: "all", label: "All Time" }
            ] as const
          ).map((tab) => {
            const isActive = dateFilter === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => {
                  onDateFilterChange(tab.key);
                  onCustomRangeChange(undefined);
                }}
                className={`px-2.5 py-1 rounded-md cursor-pointer transition-colors text-xs ${
                  isActive
                    ? "bg-white font-semibold shadow-xs text-neutral-900"
                    : "hover:bg-white/50 text-neutral-600"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Custom Date Range Trigger */}
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setIsCalendarOpen(true)}
            className={`inline-flex h-8 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-mono transition-colors ${
              dateFilter === "custom" && customRange?.from
                ? "border-neutral-900 bg-neutral-900 text-white shadow-xs font-semibold"
                : "border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-50"
            }`}
          >
            <CalendarIcon
              className={`h-3.5 w-3.5 ${
                dateFilter === "custom" ? "text-white" : "text-neutral-500"
              }`}
            />
            <span>
              {dateFilter === "custom" && customRange?.from
                ? customRange.to &&
                  customRange.from.toDateString() !==
                    customRange.to.toDateString()
                  ? `${customRange.from.toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric"
                    })} – ${customRange.to.toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric"
                    })}`
                  : customRange.from.toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric"
                    })
                : "Custom Range"}
            </span>
          </button>

          {dateFilter === "custom" && (
            <button
              type="button"
              onClick={() => {
                onDateFilterChange("today");
                onCustomRangeChange(undefined);
              }}
              title="Reset to Today"
              className="p-1 text-neutral-400 hover:text-neutral-700 rounded transition-colors"
            >
              <XMarkIcon className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Calendar Dialog Modal */}
      <Dialog open={isCalendarOpen} onOpenChange={setIsCalendarOpen}>
        <DialogContent className="w-[calc(100vw-1.5rem)] sm:w-[460px] max-w-lg p-3.5 sm:p-5">
          <DialogHeader className="gap-1 pb-1">
            <DialogTitle className="text-sm font-medium text-neutral-900">
              Select Custom Date Range
            </DialogTitle>
            <DialogDescription className="text-xs text-neutral-500">
              Select a date or drag a range to filter the ledger.
            </DialogDescription>
          </DialogHeader>

          <OrderRevenueCalendar
            orders={orders}
            dateRange={customRange}
            onSelectRange={(range) => {
              onCustomRangeChange(range);
              if (range?.from) {
                onDateFilterChange("custom");
              }
            }}
          />

          <div className="flex items-center justify-between pt-3 border-t border-neutral-100 text-xs">
            <span className="text-neutral-500 font-mono">
              {customRange?.from
                ? customRange.to &&
                  customRange.from.toDateString() !==
                    customRange.to.toDateString()
                  ? `${customRange.from.toLocaleDateString("en-US", { month: "short", day: "numeric" })} – ${customRange.to.toLocaleDateString("en-US", { month: "short", day: "numeric" })}`
                  : customRange.from.toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric"
                    })
                : "No range selected"}
            </span>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  onCustomRangeChange(undefined);
                  onDateFilterChange("today");
                  setIsCalendarOpen(false);
                }}
                className="px-3 py-1 text-neutral-500 hover:text-neutral-900 font-medium cursor-pointer"
              >
                Reset
              </button>
              <button
                type="button"
                onClick={() => {
                  if (customRange?.from) {
                    onDateFilterChange("custom");
                  }
                  setIsCalendarOpen(false);
                }}
                className="px-3 py-1 bg-neutral-900 text-white rounded-md font-medium hover:bg-neutral-800 cursor-pointer"
              >
                Apply Range
              </button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
