"use client";

import { Cancel01Icon, ShareLocation01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import Image from "next/image";

import { useBareScreen } from "#/hooks/use-bare-screen";
import { useInstallPrompt } from "#/hooks/use-install-prompt";

/**
 * Sits above the floating navbar rather than over it - this is an offer, and
 * an offer shouldn't stand between someone and the thing they came for.
 */
export function InstallPrompt() {
  const { canInstall, ios, install, snooze } = useInstallPrompt();
  // /learn keeps its composer down there - don't sit on top of it
  const bare = useBareScreen();
  if (bare || (!canInstall && !ios)) return null;

  return (
    <div className="fixed inset-x-3 bottom-28 z-40 mx-auto max-w-sm rounded-3xl bg-[#1e1e1b] p-4 backdrop-blur-2xl md:bottom-6">
      <div className="flex items-start gap-3">
        <Image src="/tmw-logo.png" alt="" width={44} height={44} className="size-11 rounded-xl" />

        <div className="flex-1">
          <p className="font-bold">Keep TeachMeWork on your home screen</p>
          <p className="mt-0.5 text-sm text-[#f5f4ef]/60">
            {ios
              ? "Tap Share, then Add to Home Screen."
              : "Opens full screen, and reminders land properly."}
          </p>
        </div>

        <button
          type="button"
          onClick={snooze}
          aria-label="Not now"
          className="flex size-8 shrink-0 items-center justify-center rounded-full text-[#f5f4ef]/40 transition-colors hover:bg-white/5 hover:text-[#f5f4ef]"
        >
          <HugeiconsIcon icon={Cancel01Icon} size={18} strokeWidth={2.4} />
        </button>
      </div>

      {canInstall ? (
        <button
          type="button"
          onClick={() => void install()}
          className="mt-3 w-full rounded-2xl bg-[#a3e635] py-3 font-bold text-[#141412] transition-opacity hover:opacity-90"
        >
          Install
        </button>
      ) : (
        <div className="mt-3 flex items-center gap-2 rounded-2xl bg-white/5 px-4 py-3 text-sm text-[#f5f4ef]/60">
          <HugeiconsIcon icon={ShareLocation01Icon} size={18} strokeWidth={2.2} />
          <span>Share &rarr; Add to Home Screen</span>
        </div>
      )}
    </div>
  );
}
