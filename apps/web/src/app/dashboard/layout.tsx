import type { Metadata } from "next";

import { InstallPrompt } from "#/components/shared/install-prompt";
import MobileBottomNavbar from "#/components/shared/mobile-bottom-navbar";
import { NavGap } from "#/components/shared/nav-gap";

// @next-codemod-ignore Cache Components adoption: this segment temporarily allows blocking.
// Remove this opt-out after verifying the segment passes validation without it.
// See: https://nextjs.org/docs/app/guides/migrating-to-cache-components
export const instant = false;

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
      <NavGap />
      <MobileBottomNavbar />
      <InstallPrompt />
    </>
  );
}
