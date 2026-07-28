"use client";

import { ArrowRight02Icon, Tick02Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import Link from "next/link";
import { useState } from "react";

import { CompanionOrb } from "#/components/shared/companion-orb";

type Quest = {
  _id: string;
  title: string;
  done: boolean;
  madeAt: number;
  href: string;
};

const DAY = 24 * 60 * 60 * 1000;

// midnight-relative, not hours-ago: something made last night is yesterday by
// morning, however few hours have actually passed
function bucketOf(at: number, now: number) {
  const midnight = new Date(now).setHours(0, 0, 0, 0);
  if (at >= midnight) return "Today";
  if (at >= midnight - DAY) return "Yesterday";
  if (at >= midnight - 7 * DAY) return "This week";
  if (at >= midnight - 30 * DAY) return "This month";
  return "Earlier";
}

const timeOf = (at: number) =>
  new Date(at).toLocaleTimeString(undefined, {
    hour: "numeric",
    minute: "2-digit",
  });

function group(quests: Quest[], now: number) {
  const out: { label: string; items: Quest[] }[] = [];
  for (const q of quests) {
    const label = bucketOf(q.madeAt, now);
    const open = out.at(-1);
    if (open?.label === label) open.items.push(q);
    else out.push({ label, items: [q] });
  }
  return out;
}

// the subscription is held by the parent so the data is already there when
// the tab is switched to; this only renders it
export function LessonHistory({ quests }: { quests: Quest[] | undefined }) {
  // pinned once - reading the clock during render isn't pure
  const [now] = useState(() => Date.now());

  if (quests === undefined) {
    return (
      <div className="flex justify-center pt-20">
        <div className="size-7 animate-spin rounded-full border-2 border-white/15 border-t-white/60" />
      </div>
    );
  }

  if (quests.length === 0) {
    return (
      <div className="flex flex-col items-center gap-3 pt-24 text-center">
        <CompanionOrb size={64} className="opacity-25" />
        <p className="text-sm text-[#f5f4ef]/40">
          Nothing here yet - ask for your first lesson
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-7">
      {group(quests, now).map((section) => (
        <section key={section.label}>
          <h2 className="mb-2 px-1 text-xs font-semibold uppercase text-[#f5f4ef]/30">
            {section.label}
          </h2>

          {/* rows share one surface split by hairlines - a list of things that
              happened, rather than a stack of cards */}
          <div className="overflow-hidden rounded-2xl bg-white/[0.04]">
            {section.items.map((q, i) => (
              <Link
                key={q._id}
                href={q.href}
                className={`group flex items-center gap-3 px-4 py-3.5 transition-colors hover:bg-white/5 ${
                  i > 0 ? "border-t border-white/5" : ""
                }`}
              >
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium text-[#f5f4ef]">{q.title}</p>
                  <p className="mt-0.5 flex items-center gap-1.5 text-xs text-[#f5f4ef]/35">
                    {q.done && (
                      <HugeiconsIcon
                        icon={Tick02Icon}
                        size={13}
                        strokeWidth={3}
                        className="text-primary"
                      />
                    )}
                    {q.done ? "Finished" : "Not finished"} · {timeOf(q.madeAt)}
                  </p>
                </div>

                <HugeiconsIcon
                  icon={ArrowRight02Icon}
                  size={17}
                  strokeWidth={2.4}
                  className="shrink-0 text-[#f5f4ef]/20 transition-colors group-hover:text-[#f5f4ef]/60"
                />
              </Link>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
