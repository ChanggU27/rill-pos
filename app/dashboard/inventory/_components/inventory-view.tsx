"use client";

import { useState } from "react";
import type { InventoryItem } from "@/lib/definitions";
import { InventoryItemCard } from "./item-card";
import { AdjustStockModal } from "./adjust-stock-modal";
import { InventoryLogModal } from "./inventory-log-modal";
import { ScrollText } from "lucide-react";
import { FloatingToast } from "@/components/shared/floating-toast";

interface InventoryViewProps {
  items: InventoryItem[];
}

export function InventoryView({ items }: InventoryViewProps) {
  const [inventoryList, setInventoryList] = useState<InventoryItem[]>(items);
  const [selectedItem, setSelectedItem] = useState<InventoryItem | null>(null);
  const [isLogModalOpen, setIsLogModalOpen] = useState(false);
  const [logInitialItemId, setLogInitialItemId] = useState<string | undefined>(
    undefined
  );
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const handleAdjust = (item: InventoryItem) => {
    setSelectedItem(item);
  };

  const handleViewLog = (item?: InventoryItem) => {
    setLogInitialItemId(item?.id);
    setIsLogModalOpen(true);
  };

  const handleStockUpdated = (itemId: string, newStock: number) => {
    const updatedItem = inventoryList.find((i) => i.id === itemId);
    const itemName = updatedItem?.name || "Item";
    const unit = updatedItem?.unit || "units";
    setInventoryList((prev) =>
      prev.map((i) =>
        i.id === itemId ? { ...i, stock: newStock, updated_at: new Date() } : i
      )
    );
    setFeedback({
      type: "success",
      message: `Stock for ${itemName} updated to ${newStock} ${unit}.`
    });
  };

  return (
    <div className="space-y-3">
      <FloatingToast
        type={feedback?.type}
        message={feedback?.message}
        onDismiss={() => setFeedback(null)}
      />
      <div className="flex items-center justify-between pb-1">
        <h2 className="text-xs font-bold uppercase tracking-wider text-neutral-500">
          Products ({inventoryList.length})
        </h2>

        <button
          type="button"
          onClick={() => handleViewLog(undefined)}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-neutral-700 bg-white border border-neutral-300 rounded-lg hover:bg-neutral-50 hover:text-neutral-900 transition-colors shadow-2xs cursor-pointer"
        >
          <ScrollText className="w-4 h-4 text-neutral-500" />
          Activity Log
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {inventoryList.map((item) => (
          <InventoryItemCard
            key={item.id}
            item={item}
            onAdjust={handleAdjust}
            onViewLog={handleViewLog}
          />
        ))}
      </div>

      <AdjustStockModal
        item={selectedItem}
        isOpen={selectedItem !== null}
        onClose={() => setSelectedItem(null)}
        onStockUpdated={handleStockUpdated}
      />

      <InventoryLogModal
        key={isLogModalOpen ? logInitialItemId || "all" : "closed"}
        isOpen={isLogModalOpen}
        onClose={() => setIsLogModalOpen(false)}
        initialItemId={logInitialItemId}
      />
    </div>
  );
}
