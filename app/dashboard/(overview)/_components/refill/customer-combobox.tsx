import { useState, useRef, useEffect } from "react";
import type { Customer } from "@/lib/definitions";
import {
  MagnifyingGlassIcon,
  ChevronUpDownIcon,
  CheckIcon,
} from "@heroicons/react/24/outline";

interface CustomerComboboxProps {
  customers: Customer[];
  selectedId: string;
  onSelect: (customerId: string) => void;
}

export default function CustomerCombobox({
  customers,
  selectedId,
  onSelect,
}: CustomerComboboxProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState("");
  const containerRef = useRef<HTMLDivElement>(null);

  //Close dropdown if the user clicks outside of it
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const selectedCustomer = customers.find((c) => c.id === selectedId);

  //filter
  const filteredCustomers = customers
    .filter((c) => {
      const q = search.toLowerCase().trim();
      if (!q) return true;
      return (
        c.name.toLowerCase().includes(q) ||
        c.phone.toLowerCase().includes(q) ||
        c.address.toLowerCase().includes(q)
      );
    })
    .sort((a, b) => {
      if (a.id === selectedId) return -1;
      if (b.id === selectedId) return 1;
      return 0;
    });

  return (
    <div ref={containerRef} className="relative w-full">
      {/* Trigger Button */}
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className="w-full flex items-center justify-between rounded-md border border-neutral-300 bg-white px-2.5 py-1.5 text-xs text-neutral-900 focus:border-blue-500 focus:outline-none transition-colors"
      >
        <span className="truncate">
          {selectedCustomer
            ? `${selectedCustomer.name} (${selectedCustomer.phone})`
            : "Select a customer..."}
        </span>
        <ChevronUpDownIcon className="h-3.5 w-3.5 text-neutral-400 shrink-0 ml-1" />
      </button>
      {/* Dropdown Menu */}
      {isOpen && (
        <div className="absolute top-full left-0 right-0 mt-1 z-50 rounded-lg border border-neutral-300 bg-white shadow-lg overflow-hidden flex flex-col">
          {/* Search Input Box */}
          <div className="p-2 border-b border-neutral-200 bg-neutral-50/50 flex items-center gap-1.5">
            <MagnifyingGlassIcon className="h-3.5 w-3.5 text-neutral-400 shrink-0" />
            <input
              type="text"
              placeholder="Search name, phone, or address..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              autoFocus
              className="w-full bg-transparent text-xs text-neutral-900 placeholder:text-neutral-400 focus:outline-none"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                className="text-neutral-400 hover:text-neutral-600 text-xs px-1"
              >
                ×
              </button>
            )}
          </div>
          {/* Customer Results List */}
          <div className="max-h-48 overflow-y-auto divide-y divide-neutral-100 text-xs">
            {filteredCustomers.length === 0 ? (
              <div className="p-3 text-center text-neutral-400 text-xs">
                No customers match &quot;{search}&quot;
              </div>
            ) : (
              filteredCustomers.map((c) => {
                const isSelected = c.id === selectedId;
                return (
                  <div
                    key={c.id}
                    onClick={() => {
                      onSelect(c.id);
                      setIsOpen(false);
                      setSearch("");
                    }}
                    className={`p-2 px-2.5 cursor-pointer flex items-center justify-between hover:bg-neutral-50 transition-colors ${
                      isSelected
                        ? "bg-blue-50/70 font-medium text-blue-950"
                        : "text-neutral-800"
                    }`}
                  >
                    <div className="min-w-0 flex-1 pr-2">
                      <div className="flex items-center gap-1.5">
                        <span className="font-semibold text-xs truncate">
                          {c.name}
                        </span>
                        <span className="text-[11px] text-neutral-500 font-normal">
                          ({c.phone})
                        </span>
                      </div>
                      <div className="text-[10px] text-neutral-400 truncate mt-0.5">
                        {c.address}
                      </div>
                    </div>
                    {isSelected && (
                      <CheckIcon className="h-4 w-4 text-blue-600 shrink-0" />
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}
