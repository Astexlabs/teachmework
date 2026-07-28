"use client";

import { ChevronDown } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useQuery } from "convex/react";

import { AskComposer } from "#/components/shared/ask-composer";
import { CompanionOrb } from "#/components/shared/companion-orb";
import { api } from "#/server/convex/_generated/api";

export function SideQuestComposer() {
  const job = useQuery(api.lessonJobs.mine, {});
  const working = job?.status === "working";

  return (
    <section className="mx-auto w-full max-w-xl px-5 pt-4">
      {/* while it builds, the whole card is the animation - the orb and the
          prompt to try something are what she's already doing */}
      {working ? (
        <AskComposer compact />
      ) : (
        <div className="flex flex-col place-items-center items-center justify-center rounded-[2rem] border-2 bg-white/5 p-4">
          <div className="flex flex-col items-center gap-3">
            <CompanionOrb size={100} />
            <p className="shimmer text-sm font-medium text-muted-foreground">
              Try something different
            </p>
          </div>

          <div className="mt-3 w-full">
            <AskComposer compact />
          </div>
        </div>
      )}

      <div className="flex w-full flex-col items-center justify-center pt-4">
        {[0, 1].map((i) => (
          <HugeiconsIcon
            key={i}
            icon={ChevronDown}
            strokeWidth={2.6}
            className={`size-${i / 0.2} animate-float-chevron -mt-${i * 4} text-muted-foreground/60`}
            style={{ animationDelay: `${i * 0.15}s` }}
          />
        ))}
      </div>

      <style jsx global>{`
        @keyframes float-chevron {
          0%,
          100% {
            transform: translateY(0);
          }
          50% {
            transform: translateY(10px);
          }
        }
        .animate-float-chevron {
          animation: float-chevron 3s ease-in-out infinite;
        }
      `}</style>
    </section>
  );
}
