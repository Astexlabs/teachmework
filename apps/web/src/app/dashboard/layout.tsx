import type { Metadata } from "next";
import { Suspense } from "react";

import { InstallPrompt } from "#/components/shared/install-prompt";
import MobileBottomNavbar from "#/components/shared/mobile-bottom-navbar";
import { NavGap } from "#/components/shared/nav-gap";

// nothing behind the sign-in belongs in an index
export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      {children}
      <Suspense fallback={<div className="h-24 md:h-0" aria-hidden />}>
        <NavGap />
      </Suspense>
      <Suspense fallback={null}>
        <MobileBottomNavbar />
        <InstallPrompt />
      </Suspense>
    </>
  );
}
