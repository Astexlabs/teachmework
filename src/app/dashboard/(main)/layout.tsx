import { Suspense } from "react";

import { DashboardHeader } from "#/components/shared/dashboard-header";

export default function MainLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <Suspense>
        <DashboardHeader />
      </Suspense>
      {children}
    </>
  );
}
