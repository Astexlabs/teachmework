import { Suspense } from "react";

import DynamicHeader from "./_components/dynamic-header";

export default function MainLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <Suspense
        fallback={
          <div className="flex items-center justify-between border-b border-white/10 px-6 py-2 lg:px-12">
            <div className="h-11 w-16 animate-pulse rounded bg-white/10" />
            <div className="flex items-center gap-3">
              <div className="h-11 w-20 animate-pulse rounded-full bg-white/10" />
              <div className="h-11 w-20 animate-pulse rounded-full bg-white/10" />
            </div>
          </div>
        }
      >
        <DynamicHeader />
      </Suspense>
      {children}
    </>
  );
}
