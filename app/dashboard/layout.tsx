import SideNav from "@/app/ui/dashboard/sidenav";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex h-screen flex-col md:flex-row md:overflow-hidden bg-slate-50 antialiased">
      {/* 1. Left Sidebar Shell */}
      <aside className="w-full flex-none md:w-64">
        <SideNav />
      </aside>

      {/* 2. Right Main Viewport */}
      <main className="grow p-3 sm:p-4 md:overflow-y-auto md:p-5 bg-slate-100/70">
        {children}
      </main>
    </div>
  );
}
