import { PlusIcon } from "@heroicons/react/24/outline";
import type { PosMetrics } from "@/lib/definitions";

export default function PostTicker({ metrics }: { metrics: PosMetrics }) {
  const totalRefills = metrics.totalRoundRefills + metrics.totalSlimRefills;

  return (
    <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-neutral-200 bg-white p-3 px-4 shadow-xs"></div>
  );
}
