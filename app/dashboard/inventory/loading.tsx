export default function InventoryLoading() {
  return (
    <div className="w-full max-w-6xl mx-auto py-2 md:py-4 px-2 sm:px-4 space-y-6 animate-pulse antialiased">
      {/* 1. Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-neutral-200 pb-4">
        <div className="h-6 w-48 bg-neutral-200 rounded" />
      </div>

      {/* 2. Top 3-Card Operational KPI Ribbon */}
      <div className="rounded-lg border border-neutral-200 bg-white shadow-xs overflow-hidden">
        <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-neutral-100">
          {[...Array(3)].map((_, i) => (
            <div
              key={i}
              className="px-4 py-3.5 flex flex-col justify-between min-h-[96px] space-y-2"
            >
              <div className="flex items-center gap-1.5">
                <div className="w-3.5 h-3.5 rounded-full bg-neutral-200 shrink-0" />
                <div className="h-3 w-32 bg-neutral-200 rounded" />
              </div>
              <div className="h-7 w-24 bg-neutral-200/90 rounded" />
              <div className="space-y-1">
                <div className="h-1.5 w-full bg-neutral-100 rounded-full" />
                <div className="h-2.5 w-40 bg-neutral-100 rounded" />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 3. Products Header & Activity Log Button */}
      <div className="flex items-center justify-between pb-1">
        <div className="h-3.5 w-24 bg-neutral-200 rounded" />
        <div className="h-8 w-28 bg-neutral-200/80 rounded-lg" />
      </div>

      {/* 4. Products Grid (4 Inventory Cards) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {[...Array(4)].map((_, i) => (
          <div
            key={i}
            className="rounded-xl border border-neutral-200 bg-white p-5 shadow-xs space-y-4"
          >
            {/* Card Header: Icon, Name & Stock Status Pill */}
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-neutral-100 border border-neutral-200/60 shrink-0" />
                <div className="space-y-1.5">
                  <div className="h-4 w-44 bg-neutral-200 rounded" />
                  <div className="h-2.5 w-20 bg-neutral-100 rounded" />
                </div>
              </div>
              <div className="h-5 w-20 bg-neutral-200/70 rounded-full" />
            </div>

            {/* Middle: Stock Level and Unit Price */}
            <div className="bg-neutral-50/70 rounded-lg p-3.5 border border-neutral-100 flex items-end justify-between">
              <div className="space-y-1">
                <div className="h-2.5 w-16 bg-neutral-200 rounded" />
                <div className="h-8 w-24 bg-neutral-200 rounded" />
              </div>
              <div className="space-y-1 text-right">
                <div className="h-2.5 w-14 bg-neutral-200 rounded ml-auto" />
                <div className="h-5 w-16 bg-neutral-200 rounded ml-auto" />
              </div>
            </div>

            {/* Action Buttons: Adjust Stock & Logs */}
            <div className="flex items-center gap-2 pt-1">
              <div className="h-9 flex-1 bg-neutral-900/10 rounded-lg" />
              <div className="h-9 w-24 bg-neutral-100 border border-neutral-200 rounded-lg" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
