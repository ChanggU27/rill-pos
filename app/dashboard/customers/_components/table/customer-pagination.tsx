"use client";

import {
  ChevronLeftIcon,
  ChevronRightIcon,
  ChevronDownIcon
} from "@heroicons/react/24/outline";
import { getPageNumbers } from "@/lib/utils";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem
} from "@/components/ui/dropdown-menu";

interface CustomerPaginationProps {
  currentPage: number;
  totalPages: number;
  pageSize: number;
  startIndex: number;
  endIndex: number;
  totalRecords: number;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
}

export function CustomerPagination({
  currentPage,
  totalPages,
  pageSize,
  startIndex,
  endIndex,
  totalRecords,
  onPageChange,
  onPageSizeChange
}: CustomerPaginationProps) {
  return (
    <div className="flex flex-col sm:flex-row items-center justify-between gap-3 p-3 sm:px-4 border-t border-neutral-200 bg-neutral-50/50">
      <div className="flex items-center justify-between w-full sm:w-auto gap-4">
        <span className="text-neutral-500 font-mono text-[11px] sm:text-xs">
          Showing{" "}
          <span className="text-black font-semibold">{startIndex + 1}</span> –{" "}
          <span className="text-black font-semibold">{endIndex}</span> of{" "}
          <span className="text-black font-semibold">{totalRecords}</span>
        </span>

        {/* Rows per page Selector */}
        <div className="flex items-center gap-1.5 sm:pl-3 sm:border-l sm:border-neutral-200">
          <span className="text-neutral-500 text-[11px] sm:text-xs">
            Per page:
          </span>
          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <button
                  type="button"
                  className="inline-flex items-center gap-1 rounded-md border border-neutral-300 bg-white px-2 py-0.5 text-xs text-neutral-800 font-medium hover:bg-neutral-50 shadow-xs cursor-pointer transition-colors focus:outline-none focus:ring-1 focus:ring-neutral-900"
                >
                  <span>{pageSize}</span>
                  <ChevronDownIcon className="h-3 w-3 text-neutral-400" />
                </button>
              }
            />
            <DropdownMenuContent align="end" className="min-w-[70px]">
              {[8, 15, 25].map((size) => (
                <DropdownMenuItem
                  key={size}
                  onClick={() => {
                    onPageSizeChange(size);
                    onPageChange(1);
                  }}
                  className={
                    pageSize === size ? "font-bold bg-neutral-100" : ""
                  }
                >
                  <span>{size}</span>
                  {pageSize === size && (
                    <span className="ml-auto font-bold text-xs">✓</span>
                  )}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {/* Pagination Controls */}
      <div className="flex items-center justify-center w-full sm:w-auto gap-1">
        <button
          type="button"
          onClick={() => onPageChange(Math.max(1, currentPage - 1))}
          disabled={currentPage === 1}
          className="inline-flex items-center justify-center h-8 px-2.5 sm:px-0 sm:w-8 rounded-md border border-neutral-300 bg-white text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900 disabled:opacity-40 disabled:pointer-events-none transition-colors cursor-pointer text-xs"
          aria-label="Previous Page"
        >
          <ChevronLeftIcon className="h-4 w-4" />
          <span className="sm:hidden ml-1 font-medium">Prev</span>
        </button>

        {/* Page Numbers (Desktop & Tablet) */}
        <div className="hidden sm:flex items-center gap-1">
          {getPageNumbers(currentPage, totalPages).map((page, idx) => {
            if (page === "...") {
              return (
                <span
                  key={`ellipsis-${idx}`}
                  className="px-1.5 text-xs text-neutral-400 select-none"
                >
                  •••
                </span>
              );
            }

            const isCurrent = page === currentPage;
            return (
              <button
                key={`page-${page}`}
                type="button"
                onClick={() => onPageChange(Number(page))}
                className={`h-8 min-w-8 px-2.5 rounded-md text-xs font-semibold transition-all cursor-pointer ${
                  isCurrent
                    ? "bg-neutral-900 text-white shadow-xs"
                    : "bg-white border border-neutral-300 text-neutral-700 hover:bg-neutral-100"
                }`}
              >
                {page}
              </button>
            );
          })}
        </div>

        {/* Mobile Current Page Indicator */}
        <div className="sm:hidden px-3 text-xs font-semibold text-neutral-800">
          Page {currentPage} of {totalPages}
        </div>

        <button
          type="button"
          onClick={() => onPageChange(Math.min(totalPages, currentPage + 1))}
          disabled={currentPage === totalPages}
          className="inline-flex items-center justify-center h-8 px-2.5 sm:px-0 sm:w-8 rounded-md border border-neutral-300 bg-white text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900 disabled:opacity-40 disabled:pointer-events-none transition-colors cursor-pointer text-xs"
          aria-label="Next Page"
        >
          <span className="sm:hidden mr-1 font-medium">Next</span>
          <ChevronRightIcon className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
