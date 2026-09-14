export default async function DashboardPage() {
  return (
    <div className="rounded-xl border border-dashed border-neutral-300 bg-white/60 p-8 text-center shadow-xs">
      <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-full bg-blue-100 text-blue-600 text-lg mb-2">
        💧
      </div>
      <h2 className="text-sm font-bold text-[rgb(38,38,38)] uppercase tracking-wider">
        Main Dashboard Canvas
      </h2>
      <p className="text-xs text-[rgb(38,38,38)]/70 mt-1 max-w-sm mx-auto">
        As we build each component, they will mount directly into this area.
      </p>
    </div>
  );
}
