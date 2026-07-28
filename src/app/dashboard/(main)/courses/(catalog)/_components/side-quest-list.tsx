"use client";

import { ArrowDown01Icon, ArrowUp01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useQuery } from "convex/react";
import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { useState } from "react";

import { CompanionOrb } from "#/components/shared/companion-orb";
import { api } from "#/server/convex/_generated/api";

const SHOWN = 3;

export function SideQuestList() {
  const quests = useQuery(api.learning.sideQuests, {});
  const [top, setTop] = useState(0);
  // which way we just moved, so a row leaves the way the others came
  const [dir, setDir] = useState(1);

  if (!quests || quests.length === 0) return null;

  const last = Math.max(0, quests.length - SHOWN);
  const at = Math.min(top, last);
  const shown = quests.slice(at, at + SHOWN);

  const step = (by: number) => {
    const next = Math.max(0, Math.min(at + by, last));
    if (next === at) return;
    setDir(by);
    setTop(next);
  };

  const arrow =
    "flex size-7 items-center justify-center rounded-full text-[#f5f4ef]/40 transition-colors hover:bg-white/5 hover:text-[#f5f4ef]/80 disabled:opacity-20 disabled:hover:bg-transparent";

  return (
    <section className="mx-auto w-full max-w-lg px-5 pt-8">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-lg font-semibold text-[#f5f4ef]">Made for you</h2>

        {quests.length > SHOWN && (
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => step(-1)}
              disabled={at === 0}
              aria-label="Newer"
              className={arrow}
            >
              <HugeiconsIcon icon={ArrowUp01Icon} size={16} strokeWidth={2.6} />
            </button>
            <button
              type="button"
              onClick={() => step(1)}
              disabled={at === last}
              aria-label="Older"
              className={arrow}
            >
              <HugeiconsIcon icon={ArrowDown01Icon} size={16} strokeWidth={2.6} />
            </button>
          </div>
        )}
      </div>

      {/* the two rows that stay put slide, the third swaps out - popLayout
          takes the leaving row out of flow so nothing jumps behind it */}
      <div className="flex flex-col gap-2 overflow-hidden">
        <AnimatePresence initial={false} mode="popLayout">
          {shown.map((q) => (
            <motion.div
              key={q._id}
              layout
              initial={{ opacity: 0, y: dir > 0 ? 28 : -28 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: dir > 0 ? -28 : 28 }}
              transition={{ type: "spring", stiffness: 520, damping: 44 }}
            >
              <Link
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
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </section>
  );
}
