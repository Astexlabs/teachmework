"use client";

import { useQuery } from "convex/react";
import Link from "next/link";

import { CompanionOrb } from "#/components/shared/companion-orb";
import { api } from "#/server/convex/_generated/api";

export function SideQuestList() {
  const quests = useQuery(api.learning.sideQuests, {});
  if (!quests || quests.length === 0) return null;

  return (
    <section className="mx-auto w-full max-w-lg px-5 pt-8">
      <h2 className="mb-3 text-lg font-semibold text-[#f5f4ef]">
        Made for you
      </h2>
      <div className="flex flex-col gap-2">
        {quests.map((q) => (
          <Link
            key={q._id}
            href={q.href}
            className="flex items-center gap-3 rounded-2xl bg-white/6 px-4 py-3.5"
          >
            <CompanionOrb size={28} />
            <span className="flex-1 font-medium text-[#f5f4ef]">{q.title}</span>
            {q.done && <span className="text-sm text-primary">done</span>}
          </Link>
        ))}
      </div>
    </section>
  );
}
