"use client";

import { ArrowDown01Icon, ArrowUp01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useQuery } from "convex/react";
import Link from "next/link";
import { useState } from "react";

import { CompanionOrb } from "#/components/shared/companion-orb";
import { api } from "#/server/convex/_generated/api";

const LATEST = 5;
const SHOWN = 3;
const ROW = 56;
const GAP = 8;

export function SideQuestList() {
  const quests = useQuery(api.learning.sideQuests, {});
  const [at, setAt] = useState(0);

  if (!quests || quests.length === 0) return null;

  const latest = quests.slice(0, LATEST);
  const last = Math.max(0, latest.length - SHOWN);
  const top = Math.min(at, last);

  // moved rather than scrolled: a scroll container inside a scrolling page
  // means two swipes to get past it on a phone
  const step = (by: number) => setAt(Math.max(0, Math.min(top + by, last)));

  const arrow =
    "flex size-7 items-center justify-center rounded-full text-[#f5f4ef]/40 transition-colors hover:bg-white/5 hover:text-[#f5f4ef]/80 disabled:opacity-20 disabled:hover:bg-transparent";

  return (
    <section className="mx-auto w-full max-w-lg px-5 pt-8">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-lg font-semibold text-[#f5f4ef]">Made for you</h2>

        {latest.length > SHOWN && (
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => step(-1)}
              disabled={top === 0}
              aria-label="Newer"
              className={arrow}
            >
              <HugeiconsIcon icon={ArrowUp01Icon} size={16} strokeWidth={2.6} />
            </button>
            <button
              type="button"
              onClick={() => step(1)}
              disabled={top === last}
              aria-label="Older"
              className={arrow}
            >
              <HugeiconsIcon icon={ArrowDown01Icon} size={16} strokeWidth={2.6} />
            </button>
          </div>
        )}
      </div>

      <div
        className="relative overflow-hidden"
        style={{ height: SHOWN * ROW + (SHOWN - 1) * GAP }}
      >
        <div
          className="flex flex-col transition-transform duration-300 ease-out"
          style={{ gap: GAP, transform: `translateY(-${top * (ROW + GAP)}px)` }}
        >
          {latest.map((q) => (
            <Link
              key={q._id}
              href={q.href}
              style={{ height: ROW }}
              className="flex shrink-0 items-center gap-3 rounded-2xl bg-white/6 px-4 transition-colors hover:bg-white/10"
            >
              <CompanionOrb size={28} />
              <span className="min-w-0 flex-1 truncate font-medium text-[#f5f4ef]">
                {q.title}
              </span>
              {q.done && <span className="shrink-0 text-sm text-primary">done</span>}
            </Link>
          ))}
        </div>

        {/* only where there's actually something hidden behind them */}
        {top > 0 && (
          <div className="pointer-events-none absolute inset-x-0 top-0 h-8 bg-linear-to-b from-[#141412] to-transparent" />
        )}
        {top < last && (
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-8 bg-linear-to-t from-[#141412] to-transparent" />
        )}
      </div>

      {quests.length > LATEST && (
        <Link
          href="/learn?view=history"
          className="mt-3 block py-2 text-center text-sm font-semibold text-[#f5f4ef]/40 transition-colors hover:text-[#f5f4ef]/80"
        >
          See all {quests.length}
        </Link>
      )}
    </section>
  );
}
