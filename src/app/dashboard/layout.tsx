import { Suspense } from "react";

import MobileBottomNavbar from "#/components/shared/mobile-bottom-navbar";
import { NavGap } from "#/components/shared/nav-gap";

// both read the search params to know whether this screen keeps its chrome,
// which next wants behind a boundary when it renders from a layout
export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      {children}
      <Suspense>
        <NavGap />
        <MobileBottomNavbar />
      </Suspense>
    </>
  );
}
