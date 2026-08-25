"use client";

import { Cancel01Icon, Tick02Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useQuery } from "convex/react";
import Link from "next/link";

import { MathText } from "#/components/shared/math-text";
import { verdictFor } from "@teachmework/core/lessons/score";
import { api } from "@teachmework/backend/api";
import { Id } from "@teachmework/backend/data-model";

export function TestReview({
  lessonId,
  title,
  courseHref,
  onRetake,
}: {
  lessonId: Id<"learningLessons">;
  title: string;
  courseHref: string;
  onRetake: () => void;
}) {
  const marked = useQuery(api.learning.testResults, { lessonId });

  if (!marked) {
    return (
      <div className="flex min-h-dvh items-center justify-center">
        <div className="size-8 animate-spin rounded-full border-2 border-white/20 border-t-white" />
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-2xl px-5 py-10">
      <div className="flex flex-col items-center text-center">
        <p className="text-xs font-semibold uppercase text-[#f5f4ef]/40">
          {title}
        </p>
        <p className="mt-3 text-6xl font-black">{marked.percent}%</p>
        <p className="mt-2 font-semibold text-primary">
          {verdictFor(marked.percent)}
        </p>
        <p className="mt-1 text-sm text-[#f5f4ef]/45">
          {marked.right} of {marked.total} right
        </p>
      </div>

      {/* the answers, finally - this is the first and only place they appear */}
      <div className="mt-10 flex flex-col gap-2">
        {marked.marks.map((m, i) => (
          <div key={m.slideId} className="rounded-2xl bg-white/[0.04] p-4">
            <div className="flex items-start gap-3">
              <span
                className={`mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full ${
                  m.correct ? "bg-primary text-[#141412]" : "bg-red-400/20 text-red-400"
                }`}
              >
                <HugeiconsIcon
                  icon={m.correct ? Tick02Icon : Cancel01Icon}
                  size={12}
                  strokeWidth={3.4}
                />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold text-[#f5f4ef]/30">
                  Question {i + 1}
                </p>
                <div className="mt-1 font-medium">
                  <MathText>{m.prompt}</MathText>
                </div>
                {m.explanation && (
                  <div className="mt-2 text-sm leading-relaxed text-[#f5f4ef]/55">
                    <MathText>{m.explanation}</MathText>
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-8 flex flex-col gap-2">
        <button
          type="button"
          onClick={onRetake}
          className="w-full rounded-full bg-primary py-3.5 font-semibold text-[#141412]"
        >
          Sit it again
        </button>
        <Link
          href={courseHref}
          className="w-full rounded-full py-3.5 text-center font-semibold text-[#f5f4ef]/50 transition-colors hover:text-[#f5f4ef]"
        >
          Done
        </Link>
      </div>
    </div>
  );
}
