import { SidebarNav } from "#/components/sidebar-nav";

export default function DashboardShellLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-full w-full">
      <SidebarNav />
      <div className="flex-1 min-w-0 md:ml-14 pb-20 md:pb-0">{children}</div>
    </div>
  );
}
