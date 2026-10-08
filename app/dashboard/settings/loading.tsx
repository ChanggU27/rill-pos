export default function SettingsLoading() {
  return (
    <div className="w-full max-w-6xl mx-auto py-2 md:py-4 px-2 sm:px-4 space-y-6 animate-pulse antialiased">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between border-b border-neutral-200 pb-3">
        <div className="h-6 w-44 bg-neutral-200 rounded" />
      </div>

      <div className="rounded-lg border border-neutral-300 bg-white overflow-hidden shadow-xs">
        <div className="md:hidden divide-y divide-neutral-200">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="p-4 space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-start gap-2.5">
                  <div className="w-2 h-2 rounded-full bg-neutral-300 shrink-0 mt-1.5" />
                  <div className="space-y-1.5">
                    <div className="h-4 w-36 bg-neutral-200 rounded" />
                    <div className="h-3 w-48 bg-neutral-100 rounded" />
                  </div>
                </div>
                <div className="h-3 w-16 bg-neutral-200 rounded shrink-0" />
              </div>

              <div className="flex items-center justify-between pt-1">
                <div className="h-3.5 w-24 bg-neutral-200 rounded" />
                <div className="flex items-center gap-1.5">
                  <div className="h-3 w-3 bg-neutral-200 rounded" />
                  <div className="h-7 w-24 bg-neutral-100 border border-neutral-200 rounded-md" />
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50/75 text-[11px] font-semibold uppercase tracking-wider text-neutral-600">
                <th className="py-3 px-4 w-2/5">
                  <div className="h-3 w-24 bg-neutral-200 rounded" />
                </th>
                <th className="py-3 px-4">
                  <div className="h-3 w-16 bg-neutral-200 rounded" />
                </th>
                <th className="py-3 px-4">
                  <div className="h-3 w-20 bg-neutral-200 rounded ml-auto" />
                </th>
                <th className="py-3 px-4">
                  <div className="h-3 w-16 bg-neutral-200 rounded ml-auto" />
                </th>
                <th className="py-3 px-4">
                  <div className="h-3 w-12 bg-neutral-200 rounded mx-auto" />
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {[...Array(5)].map((_, i) => (
                <tr key={i}>
                  <td className="py-3.5 px-4">
                    <div className="flex items-start gap-2.5">
                      <div className="w-2 h-2 rounded-full bg-neutral-300 shrink-0 mt-1.5" />
                      <div className="space-y-1.5">
                        <div className="h-4 w-40 bg-neutral-200 rounded" />
                        <div className="h-3 w-64 bg-neutral-100 rounded" />
                      </div>
                    </div>
                  </td>
                  <td className="py-3.5 px-4">
                    <div className="h-3.5 w-16 bg-neutral-100 rounded" />
                  </td>
                  <td className="py-3.5 px-4">
                    <div className="h-4 w-14 bg-neutral-200 rounded ml-auto" />
                  </td>
                  <td className="py-3.5 px-4">
                    <div className="flex items-center justify-end gap-1.5">
                      <div className="h-3 w-2.5 bg-neutral-200 rounded" />
                      <div className="h-8 w-28 bg-neutral-100 border border-neutral-200 rounded-md" />
                    </div>
                  </td>
                  <td className="py-3.5 px-4">
                    <div className="h-3.5 w-6 bg-neutral-100 rounded mx-auto" />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="px-4 py-3 bg-neutral-50/50 border-t border-neutral-200 flex items-center justify-between">
          <div className="h-4 w-28 bg-neutral-200 rounded" />
          <div className="h-8 w-28 bg-neutral-300 rounded-md" />
        </div>
      </div>
    </div>
  );
}
