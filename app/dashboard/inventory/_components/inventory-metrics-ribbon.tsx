import type { InventoryItem, PosMetrics } from "@/lib/definitions";

interface InventoryMetricsRibbonProps {
  items: InventoryItem[];
  posMetrics: PosMetrics;
}

export function InventoryMetricsRibbon({
  items,
  posMetrics
}: InventoryMetricsRibbonProps) {
  // 1. Containers on Hand & Distribution (Matches Ledger Donut: #737373 Round, #2B53CE Slim)
  const roundItem = items.find((i) => i.id === "round_5gal");
  const slimItem = items.find((i) => i.id === "slim_5gal");
  const roundStock = roundItem?.stock ?? 0;
  const slimStock = slimItem?.stock ?? 0;
  const totalContainers = roundStock + slimStock;
  const roundPercent =
    totalContainers > 0 ? Math.round((roundStock / totalContainers) * 100) : 0;
  const slimPercent = totalContainers > 0 ? 100 - roundPercent : 0;

  // 2. Retail Bottled Water on Hand & Distribution (Blue & Light Blue)
  const btl500Item = items.find((i) => i.id === "bottled_500ml");
  const btl1LItem = items.find((i) => i.id === "bottled_1l");
  const btl500Stock = btl500Item?.stock ?? 0;
  const btl1LStock = btl1LItem?.stock ?? 0;
  const totalBottles = btl500Stock + btl1LStock;
  const btl500Percent =
    totalBottles > 0 ? Math.round((btl500Stock / totalBottles) * 100) : 0;
  const btl1LPercent = totalBottles > 0 ? 100 - btl500Percent : 0;

  // 3. Today's POS Retail Sold & Distribution (Violet / Purple Palette)
  const containersSold = posMetrics.totalNewContainers;
  const bottlesSold =
    (posMetrics.totalBottled500ml || 0) + (posMetrics.totalBottled1L || 0);
  const totalSold = posMetrics.totalRetailSold;
  const containersSoldPercent =
    totalSold > 0 ? Math.round((containersSold / totalSold) * 100) : 0;
  const bottlesSoldPercent = totalSold > 0 ? 100 - containersSoldPercent : 0;

  return (
    <div className="rounded-lg border border-neutral-200 bg-white shadow-xs overflow-hidden">
      <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-neutral-100">
        {/* Card 1 (Left): Today's Retail Sold */}
        <div className="px-4 py-3.5 flex flex-col justify-between min-w-0">
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-wider text-neutral-700">
              Today&apos;s Retail Sold
            </span>
            <div className="text-xl sm:text-2xl font-bold tracking-tight text-neutral-900 mt-1 tabular-nums">
              {totalSold.toLocaleString()}{" "}
              <span className="text-xs font-normal text-neutral-500">
                units
              </span>
            </div>
          </div>

          <div className="mt-3">
            {/* Functional Distribution Bar */}
            <div className="w-full bg-neutral-100 h-1.5 rounded-full overflow-hidden flex gap-0.5">
              <div
                className="h-full bg-green-600 rounded-l-full transition-all duration-300"
                style={{ width: `${containersSoldPercent}%` }}
                title={`Containers: ${containersSold}`}
              />
              <div
                className="h-full bg-green-300 rounded-r-full transition-all duration-300"
                style={{ width: `${bottlesSoldPercent}%` }}
                title={`Bottles: ${bottlesSold}`}
              />
            </div>
            <div className="flex items-center justify-between text-[11px] text-neutral-500 mt-1.5 font-medium tabular-nums">
              <span className="flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-green-600" />
                {containersSold} Containers
              </span>
              <span className="flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-green-300" />
                {bottlesSold} Bottles
              </span>
            </div>
          </div>
        </div>

        {/* Card 2 (Middle): 5-Gal Containers */}
        <div className="px-4 py-3.5 flex flex-col justify-between min-w-0">
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-wider text-neutral-700">
              5-Gal Containers
            </span>
            <div className="text-xl sm:text-2xl font-bold tracking-tight text-neutral-900 mt-1 tabular-nums">
              {totalContainers.toLocaleString()}{" "}
              <span className="text-xs font-normal text-neutral-500">
                units
              </span>
            </div>
          </div>

          <div className="mt-3">
            {/* Functional Distribution */}
            <div className="w-full bg-neutral-100 h-1.5 rounded-full overflow-hidden flex gap-0.5">
              <div
                className="h-full bg-[#5B85AA] rounded-r-full transition-all duration-300"
                style={{ width: `${slimPercent}%` }}
                title={`Slim: ${slimStock} (${slimPercent}%)`}
              />
              <div
                className="h-full bg-[#414770] rounded-l-full transition-all duration-300"
                style={{ width: `${roundPercent}%` }}
                title={`Round: ${roundStock} (${roundPercent}%)`}
              />
            </div>
            <div className="flex items-center justify-between text-[11px] text-neutral-500 mt-1.5 font-medium tabular-nums">
              <span className="flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-[#414770]" />
                {roundStock} Slim ({slimPercent}%)
              </span>
              <span className="flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-[#5B85AA]" />
                {slimStock} Round ({roundPercent}%)
              </span>
            </div>
          </div>
        </div>

        {/* Card 3 (Right): Retail Bottled Water */}
        <div className="px-4 py-3.5 flex flex-col justify-between min-w-0">
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-wider text-neutral-700">
              Retail Bottled Water
            </span>
            <div className="text-xl sm:text-2xl font-bold tracking-tight text-neutral-900 mt-1 tabular-nums">
              {totalBottles.toLocaleString()}{" "}
              <span className="text-xs font-normal text-neutral-500">
                bottles
              </span>
            </div>
          </div>

          <div className="mt-3">
            {/* Functional Distribution Bar in Blue & Sky Blue */}
            <div className="w-full bg-neutral-100 h-1.5 rounded-full overflow-hidden flex gap-0.5">
              <div
                className="h-full bg-[#F5E2C8] rounded-l-full transition-all duration-300"
                style={{ width: `${btl500Percent}%` }}
                title={`500ml: ${btl500Stock} (${btl500Percent}%)`}
              />
              <div
                className="h-full bg-[#D88373] rounded-r-full transition-all duration-300"
                style={{ width: `${btl1LPercent}%` }}
                title={`1L: ${btl1LStock} (${btl1LPercent}%)`}
              />
            </div>
            <div className="flex items-center justify-between text-[11px] text-neutral-500 mt-1.5 font-medium tabular-nums">
              <span className="flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-[#F5E2C8] " />
                {btl500Stock} (500ml)
              </span>
              <span className="flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-[#D88373] " />
                {btl1LStock} (1L)
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
