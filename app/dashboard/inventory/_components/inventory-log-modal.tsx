"use client";

import { useState, useEffect, useTransition } from "react";
import type { InventoryLog } from "@/lib/definitions";
import { getInventoryLogsAction } from "@/lib/actions/inventory";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { formatDateTime, getPageNumbers } from "@/lib/utils";
import {
  ClockIcon,
  ArrowUpIcon,
  ArrowDownIcon,
  ChevronLeftIcon,
  ChevronRightIcon
} from "@heroicons/react/24/outline";

interface InventoryLogModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialItemId?: string;
}

const PRODUCT_FILTERS = [
  { id: "all", label: "All Items" },
  { id: "round_5gal", label: "Round 5G" },
  { id: "slim_5gal", label: "Slim 5G" },
  { id: "bottled_500ml", label: "500ml" },
  { id: "bottled_1l", label: "1L" }
];

export function InventoryLogModal({
  isOpen,
  onClose,
  initialItemId
}: InventoryLogModalProps) {
  const [selectedFilter, setSelectedFilter] = useState<string>(
    initialItemId || "all"
  );
  const [logs, setLogs] = useState<InventoryLog[]>([]);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [totalPages, setTotalPages] = useState<number>(1);
  const [totalCount, setTotalCount] = useState<number>(0);
  const [isPending, startTransition] = useTransition();

  // Fetch paginated logs whenever modal opens and filter/page changes
  useEffect(() => {
    if (!isOpen) return;
    let isMounted = true;
    startTransition(async () => {
      const itemId = selectedFilter === "all" ? undefined : selectedFilter;
      const res = await getInventoryLogsAction(itemId, currentPage, 10);
      if (isMounted && res.success && res.data) {
        setLogs(res.data.logs);
        setTotalPages(res.data.totalPages);
        setTotalCount(res.data.totalCount);
      }
    });
    return () => {
      isMounted = false;
    };
  }, [isOpen, selectedFilter, currentPage]);

  const handleFilterChange = (filterId: string) => {
    setSelectedFilter(filterId);
    setCurrentPage(1);
  };

  const getReasonLabel = (reason: string, refId?: string | null) => {
    switch (reason) {
      case "pos_sale":
        return `POS Sale ${refId ? `(#${refId.slice(0, 8)})` : ""}`;
      case "order_cancelled":
        return `Order Cancelled (Restored)`;
      case "restock":
        return "Manual Restock";
      default:
        return "Manual Adjustment";
    }
  };

  const pageNumbers = getPageNumbers(currentPage, totalPages);
  const startItem = totalCount === 0 ? 0 : (currentPage - 1) * 10 + 1;
  const endItem = Math.min(currentPage * 10, totalCount);

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-2xl bg-white border border-neutral-200 shadow-xl rounded-xl p-0 overflow-hidden gap-1">
        <DialogHeader className="p-5 pb-4 border-b border-neutral-200">
          <DialogTitle className="text-lg font-bold tracking-tight text-neutral-900 uppercase">
            Inventory Activity Log
          </DialogTitle>
          <DialogDescription className="sr-only">
            Inventory activity and stock adjustment log
          </DialogDescription>

          <div className="pt-2">
            <div className="inline-flex flex-wrap items-center p-1 bg-neutral-100 rounded-lg border border-neutral-200">
              {PRODUCT_FILTERS.map((p) => {
                const isActive = selectedFilter === p.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => handleFilterChange(p.id)}
                    className={`px-2.5 py-1 rounded-md cursor-pointer transition-colors text-xs ${
                      isActive
                        ? "bg-white font-semibold shadow-xs text-neutral-900"
                        : "hover:bg-white/50 text-neutral-600"
                    }`}
                  >
                    {p.label}
                  </button>
                );
              })}
            </div>
          </div>
        </DialogHeader>

        <div className="max-h-[420px] overflow-y-auto divide-y divide-neutral-100 p-4 space-y-2">
          {isPending ? (
            <div className="flex flex-col items-center justify-center py-16 gap-3">
              <div className="w-8 h-8 border-4 border-neutral-200 border-t-neutral-900 rounded-full animate-spin" />
              <p className="text-xs text-neutral-500 font-medium">
                Loading inventory activity log...
              </p>
            </div>
          ) : logs.length === 0 ? (
            <div className="text-center py-12">
              <ClockIcon className="w-8 h-8 text-neutral-300 mx-auto mb-2" />
              <p className="text-xs font-medium text-neutral-600">
                No activity logs recorded yet.
              </p>
              <p className="text-[11px] text-neutral-400 mt-0.5">
                Stock changes from POS sales or manual restocks will appear
                here.
              </p>
            </div>
          ) : (
            logs.map((log) => {
              const isAddition = log.change_qty > 0;
              return (
                <div
                  key={log.id}
                  className="p-3 rounded-lg border border-neutral-100 bg-neutral-50/50 hover:bg-neutral-50 transition-colors flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-neutral-900 truncate">
                        {log.item_name || log.item_id}
                      </span>
                      <span className="text-[10px] font-medium px-1.5 py-0.5 rounded-sm bg-neutral-200/60 text-neutral-700">
                        {getReasonLabel(log.reason, log.reference_id)}
                      </span>
                    </div>

                    <div className="flex items-center gap-2 text-[11px] text-neutral-500 mt-1">
                      <span>
                        Stock:{" "}
                        <strong className="text-neutral-700 tabular-nums">
                          {log.previous_stock}
                        </strong>{" "}
                        →{" "}
                        <strong className="text-neutral-700 tabular-nums">
                          {log.new_stock}
                        </strong>{" "}
                        {log.item_unit || "units"}
                      </span>
                      <span>•</span>
                      <span>{formatDateTime(log.created_at)}</span>
                    </div>
                  </div>

                  <span
                    className={`inline-flex items-center gap-0.5 px-2 py-1 rounded-md text-xs font-bold shrink-0 tabular-nums ${
                      isAddition
                        ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-600/20"
                        : "bg-rose-50 text-rose-700 ring-1 ring-rose-600/20"
                    }`}
                  >
                    {isAddition ? (
                      <ArrowUpIcon className="w-3 h-3 stroke-[2.5]" />
                    ) : (
                      <ArrowDownIcon className="w-3 h-3 stroke-[2.5]" />
                    )}
                    {isAddition ? `+${log.change_qty}` : log.change_qty}{" "}
                    {log.item_unit || "units"}
                  </span>
                </div>
              );
            })
          )}
        </div>

        {totalCount > 0 && (
          <div className="p-3 border-t border-neutral-100 bg-neutral-50 flex items-center justify-between text-xs text-neutral-500">
            <span>
              Showing{" "}
              <strong className="text-neutral-800 tabular-nums">
                {startItem}–{endItem}
              </strong>{" "}
              of{" "}
              <strong className="text-neutral-800 tabular-nums">
                {totalCount}
              </strong>{" "}
              events
            </span>

            <div className="flex items-center gap-1">
              <button
                type="button"
                disabled={currentPage <= 1 || isPending}
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                className="p-1 rounded-md border border-neutral-200 bg-white hover:bg-neutral-100 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                title="Previous page"
              >
                <ChevronLeftIcon className="w-4 h-4" />
              </button>

              <div className="flex items-center gap-1 px-1">
                {pageNumbers.map((page, idx) =>
                  typeof page === "number" ? (
                    <button
                      key={idx}
                      type="button"
                      disabled={isPending}
                      onClick={() => setCurrentPage(page)}
                      className={`px-2 py-0.5 text-xs rounded-md font-semibold cursor-pointer ${
                        currentPage === page
                          ? "bg-neutral-900 text-white"
                          : "text-neutral-600 hover:bg-neutral-200"
                      }`}
                    >
                      {page}
                    </button>
                  ) : (
                    <span key={idx} className="text-neutral-400 px-1">
                      ...
                    </span>
                  )
                )}
              </div>

              <button
                type="button"
                disabled={currentPage >= totalPages || isPending}
                onClick={() =>
                  setCurrentPage((p) => Math.min(totalPages, p + 1))
                }
                className="p-1 rounded-md border border-neutral-200 bg-white hover:bg-neutral-100 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                title="Next page"
              >
                <ChevronRightIcon className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        <DialogFooter className="p-3 border-t border-neutral-100 bg-neutral-50/50">
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            className="text-xs"
          >
            Close
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
