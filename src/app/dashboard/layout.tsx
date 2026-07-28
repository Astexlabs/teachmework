import MobileBottomNavbar from "#/components/shared/mobile-bottom-navbar";
import { NavGap } from "#/components/shared/nav-gap";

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
    </>
  );
}
