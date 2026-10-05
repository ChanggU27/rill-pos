export default function DashboardLoading() {
  return (
    <div className="space-y-2 animate-pulse antialiased">
      {/* 1. Top Metrics Ribbon Skeleton (Exact 6-Column Segmented Bar) */}
      <div className="rounded-lg border border-neutral-200 bg-white shadow-xs overflow-hidden">
        <div className="grid grid-cols-2 md:grid-cols-[1.2fr_1.35fr_0.85fr_0.85fr_0.9fr_0.9fr] divide-y md:divide-y-0 md:divide-x divide-neutral-100">
          {[...Array(6)].map((_, i) => (
            <div
              key={i}
              className={`px-3.5 py-2.5 flex flex-col justify-between min-h-[68px] ${
                i < 2 ? "col-span-2 md:col-span-1" : "col-span-1"
              } ${i === 2 || i === 4 ? "border-r border-neutral-100 md:border-r-0" : ""}`}
            >
              <div className="flex items-center gap-1.5">
                <div className="w-3.5 h-3.5 rounded-full bg-neutral-200 shrink-0" />
                <div className="h-2.5 w-16 bg-neutral-200 rounded" />
              </div>
              <div className="h-6 w-20 bg-neutral-200/90 rounded mt-1" />
              <div className="h-2.5 w-24 bg-neutral-100 rounded mt-0.5" />
            </div>
          ))}
        </div>
      </div>

      {/* 2. Main POS Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* Left Column: Order Queue (Exact h-[420px] sm:h-[480px] lg:h-[calc(100vh-140px)]) */}
        <div className="lg:col-span-7">
          <div className="rounded-xl border border-neutral-300 bg-white shadow-xs flex flex-col h-[420px] sm:h-[480px] lg:h-[calc(100vh-140px)] overflow-hidden">
            {/* Toolbar Skeleton */}
            <div className="p-3 border-b border-neutral-200 bg-neutral-50/70 space-y-2.5 shrink-0">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <div className="h-7 w-16 bg-neutral-200 rounded-lg" />
                  <div className="h-7 w-20 bg-neutral-200 rounded-lg" />
                  <div className="h-7 w-24 bg-neutral-200 rounded-lg" />
                </div>
                <div className="h-7 w-28 bg-neutral-200 rounded-lg" />
              </div>
              <div className="h-8 w-full bg-neutral-200/80 rounded-lg" />
            </div>

            {/* List Skeleton */}
            <div className="divide-y divide-neutral-100 flex-1 overflow-hidden p-1 space-y-1">
              {[...Array(6)].map((_, i) => (
                <div
                  key={i}
                  className="p-3.5 flex items-center justify-between"
                >
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <div className="h-4 w-32 bg-neutral-200 rounded" />
                      <div className="h-4 w-12 bg-neutral-100 rounded-full" />
                    </div>
                    <div className="h-3 w-44 bg-neutral-100 rounded" />
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="h-5 w-14 bg-neutral-200 rounded" />
                    <div className="h-8 w-8 bg-neutral-200 rounded-lg" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Refill Pad (Exact lg:h-[calc(100vh-140px)]) */}
        <div className="lg:col-span-5">
          <div className="rounded-xl border border-neutral-300 bg-white shadow-xs flex flex-col h-[420px] sm:h-[480px] lg:h-[calc(100vh-140px)] overflow-hidden">
            {/* Header */}
            <div className="flex items-center justify-between border-b border-neutral-200 px-4 py-2.5 bg-neutral-50/70 shrink-0">
              <div className="h-4 w-20 bg-neutral-200 rounded" />
              <div className="h-6 w-6 bg-neutral-200 rounded" />
            </div>

            {/* Body */}
            <div className="flex-1 flex flex-col justify-between p-4 overflow-hidden">
              <div className="space-y-4">
                {/* Customer Combobox Skeleton */}
                <div className="space-y-1.5">
                  <div className="h-3 w-28 bg-neutral-200 rounded" />
                  <div className="h-9 w-full bg-neutral-100 border border-neutral-200 rounded-lg" />
                </div>

                {/* Refill Steppers Grid */}
                <div className="space-y-2">
                  <div className="h-3 w-24 bg-neutral-200 rounded" />
                  <div className="grid grid-cols-2 gap-2.5">
                    <div className="h-20 bg-neutral-100 border border-neutral-200 rounded-lg p-2.5 flex flex-col justify-between">
                      <div className="h-3 w-16 bg-neutral-200 rounded" />
                      <div className="h-7 w-full bg-neutral-200/80 rounded" />
                    </div>
                    <div className="h-20 bg-neutral-100 border border-neutral-200 rounded-lg p-2.5 flex flex-col justify-between">
                      <div className="h-3 w-16 bg-neutral-200 rounded" />
                      <div className="h-7 w-full bg-neutral-200/80 rounded" />
                    </div>
                  </div>
                </div>

                {/* Containers / Bottles Grid */}
                <div className="grid grid-cols-2 gap-2.5">
                  <div className="h-16 bg-neutral-100 border border-neutral-200 rounded-lg p-2 flex flex-col justify-between">
                    <div className="h-3 w-20 bg-neutral-200 rounded" />
                    <div className="h-5 w-16 bg-neutral-200/70 rounded" />
                  </div>
                  <div className="h-16 bg-neutral-100 border border-neutral-200 rounded-lg p-2 flex flex-col justify-between">
                    <div className="h-3 w-20 bg-neutral-200 rounded" />
                    <div className="h-5 w-16 bg-neutral-200/70 rounded" />
                  </div>
                </div>
              </div>

              {/* Pinned Bottom Summary & Checkout Button */}
              <div className="border-t border-neutral-200 pt-3 space-y-2 shrink-0">
                <div className="flex justify-between items-center">
                  <div className="h-4 w-12 bg-neutral-200 rounded" />
                  <div className="h-6 w-20 bg-neutral-200 rounded" />
                </div>
                <div className="h-11 w-full bg-neutral-900/10 rounded-xl" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
