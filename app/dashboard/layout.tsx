import SideNav from "@/components/navigation/sidenav";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen md:h-screen flex-col md:flex-row md:overflow-hidden bg-neutral-50 antialiased">
      {/* Navigation (Sidebar on Desktop, Bottom Bar on Mobile) */}
      <SideNav />

      {/* Main Viewport */}
      <main className="grow p-3 pt-16 pb-16 sm:p-4 sm:pt-16 sm:pb-16 md:overflow-y-auto md:p-3.5 md:pt-3.5 md:pb-2 bg-white">
        {children}
      </main>
    </div>
  );
}
