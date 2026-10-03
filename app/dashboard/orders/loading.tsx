export default function OrdersLoading() {
  return (
    <main className="w-full p-4 md:p-6 lg:p-6 space-y-6 animate-pulse antialiased">
      {/* 1. Header & Filter Tabs */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-neutral-200">
        <div className="space-y-1">
          <div className="h-6 w-56 bg-neutral-200 rounded" />
          <div className="h-3 w-40 bg-neutral-100 rounded" />
        </div>
        <div className="flex items-center gap-2">
          <div className="h-8 w-64 bg-neutral-200/80 rounded-lg" />
          <div className="h-8 w-28 bg-neutral-200 rounded-lg" />
        </div>
      </div>

      {/* 2. Reconciliation Metric Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[...Array(4)].map((_, i) => (
          <div
            key={i}
            className="rounded-xl border border-neutral-200 bg-white p-4 space-y-2.5 shadow-xs"
          >
            <div className="flex justify-between items-center">
              <div className="h-3 w-20 bg-neutral-200 rounded" />
              <div className="w-4 h-4 rounded-full bg-neutral-100" />
            </div>
            <div className="h-7 w-28 bg-neutral-200 rounded" />
            <div className="h-3 w-36 bg-neutral-100 rounded" />
          </div>
        ))}
      </div>

      {/* 3. Analytics Charts Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Left 2 Cols: Revenue Comparison Chart */}
        <div className="lg:col-span-2 rounded-xl border border-neutral-200 bg-white p-5 shadow-xs h-[280px] flex flex-col justify-between">
          <div className="space-y-1.5">
            <div className="h-4 w-44 bg-neutral-200 rounded" />
            <div className="h-3 w-60 bg-neutral-100 rounded" />
          </div>
          <div className="h-44 w-full bg-neutral-100/70 rounded-lg flex items-end p-4 gap-3">
            {[...Array(12)].map((_, i) => (
              <div
                key={i}
                className="flex-1 bg-neutral-200 rounded-t"
                style={{ height: `${20 + ((i * 17) % 70)}%` }}
              />
            ))}
          </div>
        </div>

        {/* Right 1 Col: Donut Container Breakdown */}
        <div className="rounded-xl border border-neutral-200 bg-white p-5 shadow-xs h-[280px] flex flex-col justify-between">
          <div className="space-y-1.5">
            <div className="h-4 w-36 bg-neutral-200 rounded" />
            <div className="h-3 w-48 bg-neutral-100 rounded" />
          </div>
          <div className="flex items-center justify-center py-4">
            <div className="w-28 h-28 rounded-full border-8 border-neutral-200 border-t-neutral-300" />
          </div>
          <div className="flex justify-between pt-2 border-t border-neutral-100">
            <div className="h-3 w-20 bg-neutral-100 rounded" />
            <div className="h-3 w-16 bg-neutral-200 rounded" />
          </div>
        </div>
      </div>

      {/* 4. Orders Data Table Skeleton */}
      <div className="rounded-xl border border-neutral-200 bg-white shadow-xs overflow-hidden">
        <div className="p-4 border-b border-neutral-100 flex items-center justify-between gap-3">
          <div className="h-9 w-64 bg-neutral-100 border border-neutral-200 rounded-lg" />
          <div className="h-8 w-32 bg-neutral-100 rounded-lg" />
        </div>
        <div className="divide-y divide-neutral-100">
          {[...Array(6)].map((_, i) => (
            <div
              key={i}
              className="px-4 py-3.5 flex items-center justify-between"
            >
              <div className="flex items-center gap-4">
                <div className="h-4 w-24 bg-neutral-200 rounded" />
                <div className="h-4 w-36 bg-neutral-100 rounded" />
                <div className="h-4 w-28 bg-neutral-100 rounded" />
              </div>
              <div className="flex items-center gap-3">
                <div className="h-5 w-16 bg-neutral-200 rounded-full" />
                <div className="h-4 w-20 bg-neutral-200 rounded" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
