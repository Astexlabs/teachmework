import { Providers } from "@/lib/providers";
import { UserSyncEffect } from "@/components/user-sync-effect";

export default function LearnLayout({ children }: { children: React.ReactNode }) {
  return (
    <Providers>
      <UserSyncEffect />
      {children}
    </Providers>
  );
}
