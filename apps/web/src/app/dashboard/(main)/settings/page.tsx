import type { Metadata } from "next";

import { NotificationSettings } from "./_components/notification-settings";

// @next-codemod-ignore Cache Components adoption: this segment temporarily allows blocking.
// Remove this opt-out after verifying the segment passes validation without it.
// See: https://nextjs.org/docs/app/guides/migrating-to-cache-components
export const instant = false;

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
