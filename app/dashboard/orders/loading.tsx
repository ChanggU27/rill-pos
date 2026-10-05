export default function OrdersLoading() {
  return (
    <main className="w-full p-4 md:p-6 lg:p-6 space-y-6 animate-pulse antialiased">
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

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 rounded-lg border border-neutral-200 bg-white p-5 shadow-xs h-[280px] flex flex-col justify-between">
          <div className="flex items-center justify-between pb-3 border-b border-neutral-100">
            <div>
              <div className="h-3.5 w-44 bg-neutral-200 rounded" />
              <div className="h-2.5 w-60 bg-neutral-100 rounded mt-1" />
            </div>
            <div className="h-4 w-16 bg-neutral-100 rounded" />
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

        <div className="rounded-lg border border-neutral-200 bg-white p-5 shadow-xs h-[280px] flex flex-col justify-between">
          <div className="flex items-center justify-between pb-3 border-b border-neutral-100">
            <div>
              <div className="h-3.5 w-36 bg-neutral-200 rounded" />
              <div className="h-2.5 w-48 bg-neutral-100 rounded mt-1" />
            </div>
            <div className="h-4 w-20 bg-neutral-100 rounded" />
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

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch lg:h-[550px] lg:max-h-[550px]">
        <div className="lg:col-span-5 xl:col-span-5 h-full min-h-0">
          <div className="bg-white rounded-lg border border-neutral-200 shadow-xs p-5 flex flex-col justify-between h-full space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-neutral-100">
              <div>
                <div className="h-3.5 w-32 bg-neutral-200 rounded" />
                <div className="h-2.5 w-40 bg-neutral-100 rounded mt-1" />
              </div>
              <div className="h-4 w-20 bg-neutral-100 rounded" />
            </div>

            <div className="bg-neutral-50/80 rounded-lg p-3.5 border border-neutral-200/60 space-y-2">
              <div className="h-2.5 w-24 bg-neutral-200 rounded" />
              <div className="h-7 w-32 bg-neutral-200 rounded" />
              <div className="h-2.5 w-20 bg-neutral-100 rounded" />
            </div>

            <div className="flex-1 min-h-[140px] bg-neutral-50/50 rounded-lg border border-dashed border-neutral-200/80" />

            <div className="space-y-3 pt-2 border-t border-neutral-100">
              <div className="h-2.5 w-28 bg-neutral-200 rounded" />
              <div className="h-2 w-full bg-neutral-100 rounded-full" />
              <div className="h-2 w-full bg-neutral-100 rounded-full" />
            </div>
          </div>
        </div>

        <div className="lg:col-span-7 xl:col-span-7 min-w-0 h-full min-h-0 flex flex-col">
          <div className="bg-white rounded-lg border border-neutral-200 shadow-xs overflow-hidden h-full flex flex-col justify-between">
            <div className="border-b border-neutral-200 bg-white shrink-0">
              <div className="flex items-center justify-between px-5 pt-5 pb-3 border-b border-neutral-100">
                <div>
                  <div className="h-3.5 w-28 bg-neutral-200 rounded" />
                  <div className="h-2.5 w-44 bg-neutral-100 rounded mt-1" />
                </div>
                <div className="h-4 w-16 bg-neutral-100 rounded" />
              </div>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5 px-5 py-2.5 bg-neutral-50/60">
                <div className="h-8 flex-1 bg-white border border-neutral-200 rounded-lg" />
                <div className="flex items-center gap-2">
                  <div className="h-8 w-24 bg-white border border-neutral-200 rounded-lg" />
                  <div className="h-8 w-24 bg-white border border-neutral-200 rounded-lg" />
                </div>
              </div>
            </div>

            <div className="h-9 bg-neutral-50 border-b border-neutral-200 px-4 flex items-center justify-between">
              <div className="h-2.5 w-16 bg-neutral-200 rounded" />
              <div className="h-2.5 w-20 bg-neutral-200 rounded" />
              <div className="h-2.5 w-24 bg-neutral-200 rounded" />
              <div className="h-2.5 w-14 bg-neutral-200 rounded" />
              <div className="h-2.5 w-12 bg-neutral-200 rounded" />
              <div className="h-2.5 w-12 bg-neutral-200 rounded" />
            </div>

            <div className="divide-y divide-neutral-100 flex-1 overflow-hidden">
              {[...Array(6)].map((_, i) => (
                <div
                  key={i}
                  className="px-4 py-3.5 flex items-center justify-between"
                >
                  <div className="flex items-center gap-4">
                    <div className="h-3.5 w-20 bg-neutral-200 rounded" />
                    <div className="h-3.5 w-28 bg-neutral-100 rounded" />
                    <div className="h-3.5 w-24 bg-neutral-100 rounded" />
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="h-4 w-14 bg-neutral-200 rounded-full" />
                    <div className="h-3.5 w-16 bg-neutral-200 rounded" />
                  </div>
                </div>
              ))}
            </div>

            <div className="px-4 py-3 border-t border-neutral-200 flex items-center justify-between bg-white shrink-0">
              <div className="h-3 w-28 bg-neutral-100 rounded" />
              <div className="h-7 w-36 bg-neutral-100 rounded-lg" />
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
