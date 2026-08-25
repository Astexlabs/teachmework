"use client";

import { Medal01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import Link from "next/link";

export function LessonComplete({
  title,
  xp,
  courseHref,
  nextHref,
}: {
  title: string;
  xp: number;
  courseHref: string;
  nextHref: string | null;
}) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-6 px-6 text-center">
      <div className="flex size-24 items-center justify-center rounded-full bg-primary text-[#141412]">
        <HugeiconsIcon icon={Medal01Icon} size={48} strokeWidth={1.8} />
      </div>

      <div>
        <h1 className="text-3xl font-bold">Lesson complete</h1>
        <p className="mt-2 text-[#f5f4ef]/60">{title}</p>
      </div>

      <p className="text-xl font-bold text-primary">+{xp} XP</p>

      <div className="mt-4 flex w-full max-w-sm flex-col gap-3">
        {nextHref && (
          <Link
            href={nextHref}
            className="w-full rounded-full border-b-4 border-black/25 bg-primary py-4 font-bold text-[#141412]"
          >
            Next lesson
          </Link>
        )}
        <Link
          href={courseHref}
          className="w-full rounded-full border-b-4 border-black/30 bg-white/10 py-4 font-semibold"
        >
          Back to course
        </Link>
      </div>
    </div>
  );
}
