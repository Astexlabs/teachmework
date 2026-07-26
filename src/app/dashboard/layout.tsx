import MobileBottomNavbar from "#/components/shared/mobile-bottom-navbar";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <div className="pb-24 md:pb-0">{children}</div>
      <MobileBottomNavbar />
    </>
  );
}
