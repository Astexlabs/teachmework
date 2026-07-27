"use client";

import { ArrowDown01Icon, ArrowUp01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useQuery } from "convex/react";
import Link from "next/link";
import { useState } from "react";

import { CompanionOrb } from "#/components/shared/companion-orb";
import { play } from "#/lib/sound";
import { api } from "#/server/convex/_generated/api";

const PAGE = 3;

export function SideQuestList() {
  const quests = useQuery(api.learning.sideQuests, {});
  const [from, setFrom] = useState(0);

  if (!quests || quests.length === 0) return null;

  // clamped rather than wrapped: the newest ones are the point, and looping
  // round to them from the bottom loses which end you're at
  const top = Math.min(from, Math.max(0, quests.length - PAGE));
  const shown = quests.slice(top, top + PAGE);
  const step = (by: number) =>
    setFrom(Math.max(0, Math.min(top + by, quests.length - PAGE)));

  const paged = quests.length > PAGE;
  const arrow =
    "flex size-7 items-center justify-center rounded-full text-[#f5f4ef]/40 transition-colors hover:bg-white/5 hover:text-[#f5f4ef]/80 disabled:opacity-20 disabled:hover:bg-transparent";

  return (
    <section className="mx-auto w-full max-w-lg px-5 pt-8">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-lg font-semibold text-[#f5f4ef]">Made for you</h2>

        {paged && (
          <div className="flex items-center gap-1">
            <span className="mr-1 text-xs font-medium text-[#f5f4ef]/30">
              {top + 1}-{top + shown.length} of {quests.length}
            </span>
            <button
              type="button"
              onClick={() => {
                play("tap");
                step(-PAGE);
              }}
              disabled={top === 0}
              aria-label="Newer"
              className={arrow}
            >
              <HugeiconsIcon icon={ArrowUp01Icon} size={16} strokeWidth={2.6} />
            </button>
            <button
              type="button"
              onClick={() => {
                play("tap");
                step(PAGE);
              }}
              disabled={top + PAGE >= quests.length}
              aria-label="Older"
              className={arrow}
            >
              <HugeiconsIcon
                icon={ArrowDown01Icon}
                size={16}
                strokeWidth={2.6}
              />
            </button>
          </div>
        )}
      </div>

      <div className="flex flex-col gap-2">
        {shown.map((q) => (
          <Link
            key={q._id}
            href={q.href}
            className="flex items-center gap-3 rounded-2xl bg-white/6 px-4 py-3.5 transition-colors hover:bg-white/10"
          >
            <CompanionOrb size={28} />
            <span className="min-w-0 flex-1 truncate font-medium text-[#f5f4ef]">
              {q.title}
            </span>
            {q.done && (
              <span className="shrink-0 text-sm text-primary">done</span>
            )}
          </Link>
        ))}
      </div>
    </section>
  );
}
