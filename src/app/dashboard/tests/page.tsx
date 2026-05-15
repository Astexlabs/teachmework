"use client";

import Link from "next/link";
import { useQuery } from "convex/react";
import { HugeiconsIcon } from "@hugeicons/react";
import { Award03Icon, Timer01Icon, VideoReplayIcon } from "@hugeicons/core-free-icons";

import { api } from "#/server/convex/_generated/api";

export default function TestsPage() {
  const dashboard = useQuery(api.learnerProfiles.dashboard, {});

  return (
    <div className="min-h-full bg-[#f7f6f1]">
      <header className="sticky top-0 z-10 bg-[#f7f6f1]/95 px-4 pt-4 pb-3 backdrop-blur">
        <div className="mx-auto w-full max-w-3xl">
          <p className="text-xs font-medium text-[#587067]">Timed practice</p>
          <h1 className="mt-1 text-[1.35rem] font-semibold text-[#17352e]">Test engine preview</h1>
          <p className="mt-1 text-sm leading-6 text-[#587067]">
            Start with focused practice, build into weekly ladders, and grow toward elite live sessions.
          </p>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-3xl flex-col gap-4 px-4 pb-28 pt-4">
        <div className="grid gap-3 md:grid-cols-3">
          <div className="rounded-[2rem] bg-white px-5 py-5">
            <HugeiconsIcon icon={Timer01Icon} size={18} className="text-[#123b32]" />
            <p className="mt-4 text-sm font-semibold text-[#17352e]">Timed subject drills</p>
            <p className="mt-2 text-sm leading-6 text-[#587067]">
              Run short practice blocks around one subject or one weak topic.
            </p>
          </div>

          <div className="rounded-[2rem] bg-white px-5 py-5">
            <HugeiconsIcon icon={Award03Icon} size={18} className="text-[#123b32]" />
            <p className="mt-4 text-sm font-semibold text-[#17352e]">Weekly ladders</p>
            <p className="mt-2 text-sm leading-6 text-[#587067]">
              Rankings and tournament windows will sit here once your study track is set.
            </p>
          </div>

          <div className="rounded-[2rem] bg-[#dfe8e2] px-5 py-5">
            <HugeiconsIcon icon={VideoReplayIcon} size={18} className="text-[#123b32]" />
            <p className="mt-4 text-sm font-semibold text-[#17352e]">Elite live support</p>
            <p className="mt-2 text-sm leading-6 text-[#587067]">
              Live classes and replay history are reserved for the higher tier in the roadmap.
            </p>
          </div>
        </div>

        <div className="rounded-[2rem] bg-[#123b32] px-5 py-5 text-white">
          <p className="text-sm font-semibold">
            {dashboard?.recommendations.nextAction.label || "Set your study path"}
          </p>
          <p className="mt-2 text-sm leading-6 text-white/75">
            {dashboard?.recommendations.nextAction.reason ||
              "The better we know your goals, the better your tests and reminders will feel."}
          </p>
          <Link href={dashboard?.recommendations.nextAction.href || "/dashboard/profile"} className="mt-4 inline-block rounded-full bg-white px-4 py-2 text-sm font-semibold text-[#123b32]">
            Continue
          </Link>
        </div>
      </main>
    </div>
  );
}
