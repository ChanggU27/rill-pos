export default function CustomersLoading() {
  return (
    <div className="w-full max-w-6xl mx-auto py-2 md:py-4 px-2 sm:px-4 space-y-6 animate-pulse antialiased">
      {/* 1. Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between border-b border-neutral-200 pb-2">
        <div className="h-6 w-56 bg-neutral-200 rounded" />
      </div>

      {/* 2. Search, Add Customer & Sort Action Ribbon */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-2.5">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 flex-1">
          {/* Search Bar Skeleton */}
          <div className="h-9 w-full md:max-w-xs bg-neutral-100 border border-neutral-200 rounded-lg" />
          {/* Add Customer Button Skeleton */}
          <div className="h-9 w-32 bg-neutral-200 rounded-lg" />
          {/* Sort Dropdown Skeleton */}
          <div className="h-9 w-28 bg-neutral-100 border border-neutral-200 rounded-lg" />
        </div>
      </div>

      {/* 3. Customers Table Card */}
      <div className="rounded-xl border border-neutral-300 bg-white shadow-xs overflow-hidden">
        {/* Table Header Row */}
        <div className="bg-neutral-50/80 border-b border-neutral-200 px-4 py-3 grid grid-cols-12 gap-4 text-xs">
          <div className="col-span-3 h-3 w-20 bg-neutral-200 rounded" />
          <div className="col-span-2 h-3 w-16 bg-neutral-200 rounded" />
          <div className="col-span-3 h-3 w-20 bg-neutral-200 rounded" />
          <div className="col-span-1 h-3 w-12 bg-neutral-200 rounded" />
          <div className="col-span-1 h-3 w-14 bg-neutral-200 rounded" />
          <div className="col-span-1 h-3 w-16 bg-neutral-200 rounded" />
          <div className="col-span-1 h-3 w-10 bg-neutral-200 rounded justify-self-end" />
        </div>

        {/* Table Body Rows */}
        <div className="divide-y divide-neutral-100">
          {[...Array(8)].map((_, i) => (
            <div
              key={i}
              className="px-4 py-3.5 grid grid-cols-12 gap-4 items-center"
            >
              {/* Customer Avatar & Name */}
              <div className="col-span-3 flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-neutral-200 shrink-0" />
                <div className="space-y-1.5 min-w-0">
                  <div className="h-3.5 w-28 bg-neutral-200 rounded" />
                  <div className="h-2.5 w-16 bg-neutral-100 rounded" />
                </div>
              </div>

              {/* Phone / Contact */}
              <div className="col-span-2">
                <div className="h-3 w-24 bg-neutral-100 rounded" />
              </div>

              {/* Address */}
              <div className="col-span-3">
                <div className="h-3 w-36 bg-neutral-100 rounded" />
              </div>

              {/* Total Orders Badge */}
              <div className="col-span-1">
                <div className="h-5 w-10 bg-neutral-200/80 rounded-full" />
              </div>

              {/* Total Spent */}
              <div className="col-span-1">
                <div className="h-3.5 w-14 bg-neutral-200 rounded" />
              </div>

              {/* Last Order Date */}
              <div className="col-span-1">
                <div className="h-3 w-16 bg-neutral-100 rounded" />
              </div>

              {/* Action Buttons */}
              <div className="col-span-1 flex items-center justify-end gap-1.5">
                <div className="w-7 h-7 bg-neutral-100 rounded-md" />
                <div className="w-7 h-7 bg-neutral-100 rounded-md" />
              </div>
            </div>
          ))}
        </div>

        {/* Pagination Footer Skeleton */}
        <div className="border-t border-neutral-200 px-4 py-3 bg-neutral-50/50 flex items-center justify-between">
          <div className="h-3 w-36 bg-neutral-200 rounded" />
          <div className="flex items-center gap-1.5">
            <div className="h-8 w-16 bg-neutral-200 rounded-lg" />
            <div className="h-8 w-16 bg-neutral-200 rounded-lg" />
          </div>
        </div>
      </div>
    </div>
  );
}
