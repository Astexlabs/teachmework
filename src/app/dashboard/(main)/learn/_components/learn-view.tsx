"use client";

import { Cancel01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";

import { AskComposer } from "#/components/shared/ask-composer";
import { CompanionOrb } from "#/components/shared/companion-orb";

import { LessonHistory } from "./lesson-history";
import { ViewSwitch } from "./view-switch";

export function LearnView() {
  const params = useSearchParams();
  const view = params.get("view") === "history" ? "history" : "chat";

  return (
    <main className="flex min-h-dvh flex-col bg-[#141412] text-[#f5f4ef]">
      {/* the screen has no header or navbar, so the way out lives here */}
      <div className="sticky top-0 z-20 flex items-center gap-2 bg-[#141412] px-4 py-3">
        <Link
          href="/courses"
          aria-label="Leave"
          className="flex size-9 shrink-0 items-center justify-center rounded-full text-[#f5f4ef]/50 transition-colors hover:bg-white/5 hover:text-[#f5f4ef]"
        >
          <HugeiconsIcon icon={Cancel01Icon} size={22} strokeWidth={2.4} />
        </Link>

        <div className="flex flex-1 justify-center">
          <ViewSwitch active={view} />
        </div>

        <div className="size-9 shrink-0" aria-hidden />
      </div>

      {view === "history" ? (
        <div className="mx-auto w-full max-w-2xl flex-1 px-5 pb-16 pt-4">
          <LessonHistory />
        </div>
      ) : (
        <>
          {/* she sits in the empty middle, faint - the room to think is the
              point of the screen, and the composer waits at the bottom */}
          <div className="flex flex-1 items-center justify-center px-5">
            <CompanionOrb size={120} className="opacity-15" />
          </div>

          <div className="sticky bottom-0 mx-auto w-full max-w-2xl px-5 pb-6">
            <AskComposer />
          </div>
        </>
      )}
    </main>
  );
}
