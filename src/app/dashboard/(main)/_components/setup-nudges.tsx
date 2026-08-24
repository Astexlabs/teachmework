"use client";

import { ArrowRight02Icon, Notification01Icon, SmartPhone01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";

import { useInstallPrompt } from "#/hooks/use-install-prompt";
import { usePushOptin } from "#/hooks/use-push-optin";

/**
 * Two things that make the app behave like an app, offered where the other
 * cards are. Each row goes away for good once it's been done.
 */
export default function SetupNudges() {
  const push = usePushOptin();
  const { canInstall, ios, install } = useInstallPrompt();

  const wantsPush = push.state === "off" || push.state === "asking";
  const wantsInstall = canInstall || ios;
  if (!wantsPush && !wantsInstall) return null;

  return (
    <div className="rounded-4xl border-2 border-white/10 p-6">
      <p className="font-semibold uppercase tracking-wide text-[#f5f4ef]/50">Finish setting up</p>

      <div className="mt-3 flex flex-col gap-1">
        {wantsPush && (
          <button
            type="button"
            disabled={push.state === "asking"}
            onClick={() => void push.enable()}
            className="flex items-center gap-3 rounded-2xl px-2 py-3 text-left transition-colors hover:bg-white/5 disabled:opacity-40"
          >
            <HugeiconsIcon icon={Notification01Icon} size={20} strokeWidth={2} />
            <span className="flex-1">
              <span className="block text-sm font-medium">Turn on reminders</span>
              <span className="block text-xs text-[#f5f4ef]/50">
                A nudge on the days you pick, nothing else
              </span>
            </span>
            <HugeiconsIcon icon={ArrowRight02Icon} size={16} strokeWidth={2.4} />
          </button>
        )}

        {wantsInstall && (
          <button
            type="button"
            disabled={ios}
            onClick={() => void install()}
            className="flex items-center gap-3 rounded-2xl px-2 py-3 text-left transition-colors hover:bg-white/5 disabled:opacity-100"
          >
            <HugeiconsIcon icon={SmartPhone01Icon} size={20} strokeWidth={2} />
            <span className="flex-1">
              <span className="block text-sm font-medium">Add to your home screen</span>
              <span className="block text-xs text-[#f5f4ef]/50">
                {ios ? "Tap Share, then Add to Home Screen" : "Opens full screen, loads faster"}
              </span>
            </span>
            {!ios && <HugeiconsIcon icon={ArrowRight02Icon} size={16} strokeWidth={2.4} />}
          </button>
        )}
      </div>
    </div>
  );
}
