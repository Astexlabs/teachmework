import type { Metadata } from "next";

import { NotificationSettings } from "./_components/notification-settings";

export const metadata: Metadata = {
  title: "Settings",
  robots: { index: false, follow: false },
};

export default function SettingsPage() {
  return (
    <div className="mx-auto w-full max-w-lg px-5 py-8">
      <h1 className="text-xl font-bold">Settings</h1>
      <p className="mt-1 text-sm text-[#f5f4ef]/50">
        How often we get in touch, and when.
      </p>

      <NotificationSettings />
    </div>
  );
}
