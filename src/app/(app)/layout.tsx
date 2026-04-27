import { Providers } from "@/lib/providers";
import { SidebarNav } from "@/components/sidebar-nav";
import { UserSyncEffect } from "@/components/user-sync-effect";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <Providers>
      <SidebarNav />
      <UserSyncEffect />
      <div className="flex-1 md:ml-14 pb-20 md:pb-0">
        {children}
      </div>
    </Providers>
  );
}
