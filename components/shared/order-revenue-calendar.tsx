"use client";

import * as React from "react";
import type { Order } from "@/lib/definitions";
import type { DateRange } from "react-day-picker";
import { Calendar, CalendarDayButton } from "@/components/ui/calendar";
import { Card, CardContent } from "@/components/ui/card";

interface OrderRevenueCalendarProps {
  orders: Order[];
  dateRange: DateRange | undefined;
  onSelectRange: (range: DateRange | undefined) => void;
}

export function OrderRevenueCalendar({
  orders,
  dateRange,
  onSelectRange,
}: OrderRevenueCalendarProps) {
  const [serverRevenueMap, setServerRevenueMap] = React.useState<Record<string, number> | null>(null);

  React.useEffect(() => {
    let isMounted = true;
    fetch("/api/orders/daily-revenue")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data && isMounted) {
          setServerRevenueMap(data);
        }
      })
      .catch((err) => {
        console.error("Failed to load daily revenue map", err);
      });
    return () => {
      isMounted = false;
    };
  }, []);

  const dailyRevenueMap = React.useMemo(() => {
    if (serverRevenueMap) {
      return serverRevenueMap;
    }
    const map: Record<string, number> = {};
    for (let i = 0; i < orders.length; i++) {
      const o = orders[i];
      if (o.status === "cancelled") continue;
      const d = new Date(o.created_at);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
      map[key] = (map[key] || 0) + Number(o.total_amount || 0);
    }
    return map;
  }, [orders, serverRevenueMap]);


  return (
    <Card className="w-full border-neutral-200 shadow-sm">
      <CardContent className="p-1 sm:p-3 w-full">
        <Calendar
          mode="range"
          selected={dateRange}
          onSelect={onSelectRange}
          numberOfMonths={1}
          captionLayout="dropdown"
          className="w-full p-0 sm:p-1 [--cell-size:38px] min-[390px]:[--cell-size:42px] sm:[--cell-size:48px] md:[--cell-size:52px]"
          classNames={{
            root: "w-full",
            months: "w-full relative",
            month: "w-full gap-2 sm:gap-3",
            month_grid: "w-full",
            week: "mt-1 flex w-full justify-between",
            weekdays: "flex w-full justify-between",
          }}
          formatters={{
            formatMonthDropdown: (date) => {
              return date.toLocaleString("default", { month: "long" });
            },
          }}
          components={{
            DayButton: ({ children, modifiers, day, ...props }) => {
              const d = day.date;
              const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
              const revenue = dailyRevenueMap[key];

              return (
                <CalendarDayButton day={day} modifiers={modifiers} {...props}>
                  {children}
                  {!modifiers.outside && (
                    <span
                      className={`text-[9px] sm:text-[10px] font-mono leading-none tracking-tight ${modifiers.selected
                        ? "text-neutral-400 opacity-80"
                        : "text-neutral-500"
                        }`}
                    >
                      {revenue ? `₱${revenue.toLocaleString()}` : "—"}
                    </span>
                  )}
                </CalendarDayButton>
              );
            },
          }}
        />
      </CardContent>
    </Card>
  );
}
