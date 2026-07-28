"use client";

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
      <div className="px-5 pt-5">
        <ViewSwitch active={view} />
      </div>

      {view === "history" ? (
        <div className="mx-auto w-full max-w-2xl flex-1 px-5 pb-10 pt-6">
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
