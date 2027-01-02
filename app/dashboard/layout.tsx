import SideNav from "@/components/navigation/sidenav";
import { DemoProvider } from "@/components/shared/demo-context";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const isDemoMode = process.env.DEMO_MODE === "true";
  const demoPinHint =
    isDemoMode && process.env.DEMO_PIN_HINT?.trim()
      ? process.env.DEMO_PIN_HINT.trim()
      : null;

  return (
    <DemoProvider isDemoMode={isDemoMode} demoPinHint={demoPinHint}>
      <div className="flex min-h-screen md:h-screen flex-col md:flex-row md:overflow-hidden bg-neutral-50 antialiased">
        <SideNav />

        <main className="grow p-3 pt-16 pb-16 sm:p-4 sm:pt-16 sm:pb-16 md:overflow-y-auto md:p-3.5 md:pt-3.5 md:pb-2 bg-white">
          {isDemoMode && (
            <div className="mb-3 rounded-lg border border-amber-200 bg-amber-50 px-3 py-1.5 text-xs text-amber-900 flex items-center justify-between gap-2">
              <span>
                <span className="font-semibold">Demo Mode</span> — sample data
                only.
              </span>
            </div>
          )}
          {children}
        </main>
      </div>
    </DemoProvider>
  );
}
