"use client";

import { useQuery } from "convex/react";
import Link from "next/link";

import { CompanionOrb } from "#/components/shared/companion-orb";
import { api } from "#/server/convex/_generated/api";

export function LessonHistory() {
  const quests = useQuery(api.learning.sideQuests, {});

  if (!quests) return null;

  if (quests.length === 0) {
    return (
      <div className="flex flex-col items-center gap-3 pt-16 text-center">
        <CompanionOrb size={52} />
        <p className="font-medium text-[#f5f4ef]/50">
          Nothing here yet. Ask for your first lesson.
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-2 pt-6 pb-16">
      {quests.map((q) => (
        <Link
          key={q._id}
          href={q.href}
          className="flex items-center gap-3 rounded-2xl bg-white/6 px-4 py-3.5 transition-colors hover:bg-white/10"
        >
          <CompanionOrb size={28} />
          <span className="min-w-0 flex-1 truncate font-medium text-[#f5f4ef]">
            {q.title}
          </span>
          {q.done && <span className="shrink-0 text-sm text-primary">done</span>}
        </Link>
      ))}
    </div>
  );
}
