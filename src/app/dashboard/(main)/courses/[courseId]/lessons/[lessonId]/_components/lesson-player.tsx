"use client";

import { SignInButton } from "@clerk/nextjs";
import { useConvexAuth, useMutation, useQuery } from "convex/react";
import { useState } from "react";

import {
  emptyResponse,
  isAnswered,
  type SlideResponse,
} from "#/lib/lessons/schema";
import { api } from "#/server/convex/_generated/api";
import { Id } from "#/server/convex/_generated/dataModel";

import { LessonComplete } from "./lesson-complete";
import { LessonProgressBar } from "./lesson-progress-bar";
import { LessonVerdictBar } from "./lesson-verdict-bar";
import { SlideView } from "./slide-view";

type Verdict = {
  slideId: Id<"learningSlides">;
  correct: boolean;
  xp: number;
  explanation: string | null;
};

export function LessonPlayer({
  courseIdOrSlug,
  lessonId,
}: {
  courseIdOrSlug: string;
  lessonId: Id<"learningLessons">;
}) {
  const { isAuthenticated } = useConvexAuth();
  const data = useQuery(api.learning.lesson, { courseIdOrSlug, lessonId });
  const submitSlide = useMutation(api.learning.submitSlide);
  const completeLesson = useMutation(api.learning.completeLesson);

  const [index, setIndex] = useState(0);
  const [responses, setResponses] = useState<Record<string, SlideResponse>>({});
  const [verdict, setVerdict] = useState<Verdict | null>(null);
  const [showWhy, setShowWhy] = useState(false);
  const [sessionXp, setSessionXp] = useState(0);
  const [finished, setFinished] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const courseHref = `/courses/${courseIdOrSlug}`;

  if (data === undefined) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#141412]">
        <div className="size-8 animate-spin rounded-full border-2 border-white/20 border-t-white" />
      </div>
    );
  }

  if (!data) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#141412] text-[#f5f4ef]/50">
        lesson not found
      </div>
    );
  }

  if (finished) {
    return (
      <div className="min-h-screen bg-[#141412] text-[#f5f4ef]">
        <LessonComplete
          title={data.lesson.title}
          xp={sessionXp}
          courseHref={courseHref}
          nextHref={
            data.nextLessonId
              ? `${courseHref}/lessons/${data.nextLessonId}`
              : null
          }
        />
      </div>
    );
  }

  const slide = data.slides[index];

  if (!slide) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-[#141412] px-6 text-center text-[#f5f4ef]/50">
        <p>no slides here yet</p>
        <a href={courseHref} className="font-semibold text-primary">
          Back to course
        </a>
      </div>
    );
  }

  const widget = slide.body.kind === "interactive" ? slide.body.widget : null;
  const res = widget
    ? (responses[slide._id] ?? emptyResponse(widget))
    : ({ kind: "choice", selected: [] } as SlideResponse);

  const solved = new Set<string>(data.solvedSlideIds);
  const shown = verdict?.slideId === slide._id ? verdict : null;
  const locked = Boolean(shown?.correct) || solved.has(slide._id);
  const isLast = index === data.slides.length - 1;

  const advance = async () => {
    setShowWhy(false);
    setVerdict(null);
    if (!isLast) return setIndex(index + 1);

    setBusy(true);
    try {
      await completeLesson({ lessonId });
      setFinished(true);
    } catch {
      setErr("couldn't save your progress - try again");
    } finally {
      setBusy(false);
    }
  };

  const check = async () => {
    if (!widget) return;
    setBusy(true);
    setErr(null);
    try {
      const out = await submitSlide({ slideId: slide._id, response: res });
      setVerdict({ slideId: slide._id, ...out });
      setSessionXp(sessionXp + out.xp);
    } catch {
      setErr("couldn't check that answer - try again");
    } finally {
      setBusy(false);
    }
  };

  const retry = () => {
    if (!widget) return;
    setVerdict(null);
    setShowWhy(false);
    setResponses({ ...responses, [slide._id]: emptyResponse(widget) });
  };

  return (
    <div className="min-h-screen bg-[#141412] text-[#f5f4ef]">
      <LessonProgressBar
        closeHref={courseHref}
        total={data.slides.length}
        current={index + (shown?.correct ? 1 : 0)}
        xp={sessionXp}
      />

      <div className="mx-auto w-full max-w-lg px-5 pb-64 pt-10">
        <SlideView
          body={slide.body}
          res={res}
          locked={locked || busy}
          onChange={(next) =>
            setResponses({ ...responses, [slide._id]: next })
          }
        />
        {err && <p className="mt-6 text-sm text-red-400">{err}</p>}
      </div>

      {shown ? (
        <LessonVerdictBar
          correct={shown.correct}
          xp={shown.xp}
          explanation={shown.explanation}
          showWhy={showWhy}
          onWhy={() => setShowWhy(true)}
          onNext={shown.correct ? advance : retry}
          nextLabel={shown.correct ? (isLast ? "Finish" : "Continue") : "Try again"}
          busy={busy}
        />
      ) : (
        <div className="fixed inset-x-0 bottom-0 z-40 bg-[#141412]/80 backdrop-blur-xl">
          <div className="mx-auto w-full max-w-lg px-5 pb-6 pt-4">
            {widget && !locked ? (
              isAuthenticated ? (
                <button
                  type="button"
                  onClick={check}
                  disabled={!isAnswered(res) || busy}
                  className="w-full rounded-full border-b-4 border-black/25 bg-primary py-4 font-bold text-[#141412] transition-opacity disabled:border-transparent disabled:bg-white/10 disabled:text-[#f5f4ef]/40"
                >
                  Check
                </button>
              ) : (
                <SignInButton mode="modal">
                  <button className="w-full rounded-full border-b-4 border-black/25 bg-primary py-4 font-bold text-[#141412]">
                    Sign in to answer
                  </button>
                </SignInButton>
              )
            ) : (
              <button
                type="button"
                onClick={advance}
                disabled={busy}
                className="w-full rounded-full border-b-4 border-black/25 bg-primary py-4 font-bold text-[#141412] disabled:opacity-60"
              >
                {isLast ? "Finish" : "Continue"}
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
