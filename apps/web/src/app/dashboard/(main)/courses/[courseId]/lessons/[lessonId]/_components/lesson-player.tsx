"use client";

import { useMutation, useQuery } from "convex/react";
import { useRouter } from "next/navigation";
import { use, useState } from "react";

import { CompanionCallout } from "#/components/shared/companion-callout";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "#/components/ui/alert-dialog";
import { CompanionOrb } from "#/components/shared/companion-orb";
import { CompanionSheet } from "#/components/shared/companion-sheet";
import { useLeaveGuard } from "#/hooks/use-leave-guard";
import { useSlideDwell } from "#/hooks/use-slide-dwell";
import { nudgeLine } from "@teachmework/core/lessons/nudge";
import {
  emptyResponse,
  isAnswered,
  type SlideResponse,
} from "@teachmework/core/lessons/schema";
import { starters } from "@teachmework/core/lessons/starters";
import { api } from "@teachmework/backend/api";
import { Id } from "@teachmework/backend/data-model";

import { LessonComplete } from "./lesson-complete";
import { LessonProgressBar } from "./lesson-progress-bar";
import { LessonVerdictBar } from "./lesson-verdict-bar";
import { play } from "#/lib/sound";

import { SlideView } from "./slide-view";
import { TestReview } from "./test-review";

type Verdict = {
  slideId: Id<"learningSlides">;
  correct: boolean;
  xp: number;
  explanation: string | null;
};

export function LessonPlayer({
  params,
}: {
  params: Promise<{ courseId: string; lessonId: Id<"learningLessons"> }>;
}) {
  const { courseId: courseIdOrSlug, lessonId } = use(params);
  const data = useQuery(api.learning.lesson, { courseIdOrSlug, lessonId });
  const submitSlide = useMutation(api.learning.submitSlide);
  const completeLesson = useMutation(api.learning.completeLesson);
  const markPlace = useMutation(api.learning.markPlace);
  const endCompanion = useMutation(api.learning.endCompanion);
  const restartLesson = useMutation(api.learning.restartLesson);
  const router = useRouter();

  const [index, setIndex] = useState(0);
  const [responses, setResponses] = useState<Record<string, SlideResponse>>({});
  const [verdict, setVerdict] = useState<Verdict | null>(null);
  const [showWhy, setShowWhy] = useState(false);
  const [sessionXp, setSessionXp] = useState(0);
  const [finished, setFinished] = useState(false);
  const [busy, setBusy] = useState(false);
  const [retrying, setRetrying] = useState<Record<string, boolean>>({});
  const [err, setErr] = useState<string | null>(null);
  const [companionOpen, setCompanionOpen] = useState(false);
  const [misses, setMisses] = useState<Record<string, number>>({});
  const [seen, setSeen] = useState<string | null>(null);
  const [hushed, setHushed] = useState<Id<"learningSlides"> | null>(null);
  const [seed, setSeed] = useState<string | null>(null);
  const [leaving, setLeaving] = useState(false);
  const [resumed, setResumed] = useState(false);

  // hooks can't sit below the loading returns, so key off the slide id directly
  const slideKey = data?.slides[index]?._id ?? "";
  const stalled = useSlideDwell(slideKey);
  const thread = useQuery(
    api.learning.tutorThread,
    slideKey ? { slideId: slideKey as Id<"learningSlides"> } : "skip",
  );

  // a refresh keeps the conversation; genuinely leaving or arriving fresh
  // clears it, along with any slides she made that nobody kept
  useLeaveGuard({
    key: `lesson:${lessonId}`,
    warn: !finished,
    onArrive: () => void endCompanion({ lessonId }),
    onLeave: () => void endCompanion({ lessonId }),
  });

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
    if (data.lesson.kind === "test") {
      return (
        <div className="min-h-screen bg-[#141412] text-[#f5f4ef]">
          <TestReview
            lessonId={lessonId}
            title={data.lesson.title}
            courseHref={courseHref}
            onRetake={async () => {
              await restartLesson({ lessonId });
              setFinished(false);
              setIndex(0);
              setResponses({});
              setVerdict(null);
            }}
          />
        </div>
      );
    }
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

  if (!resumed && data.resumeIndex !== null) {
    setResumed(true);
    if (data.resumeIndex > 0 && data.resumeIndex < data.slides.length) {
      setIndex(data.resumeIndex);
    }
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
  // a slide they already got right shows what they put, not a blank slate
  const past = data.pastAnswers.find((a) => a.slideId === slide._id)?.response;
  const res = widget
    ? (responses[slide._id] ?? past ?? emptyResponse(widget))
    : ({ kind: "choice", selected: [] } as SlideResponse);

  // a paper: no companion, no verdict per question, nothing revealed until it
  // is handed in
  const paper = data.lesson.kind === "test";
  const solved = new Set<string>(data.solvedSlideIds);
  const shown = verdict?.slideId === slide._id ? verdict : null;
  // solved locks the slide, unless they've asked to have another go at it
  const locked = paper
    ? busy
    : Boolean(shown?.correct) || (solved.has(slide._id) && !retrying[slide._id]);
  const isLast = index === data.slides.length - 1;
  const slideMisses = misses[slide._id] ?? 0;
  const nudge = nudgeLine(slide.body, slideMisses);

  const lastFromThem = [...(thread?.transcript ?? [])]
    .reverse()
    .find((l) => l.from === "them");
  const unread = Boolean(lastFromThem) && seen !== lastFromThem?.text;

  const calling =
    !paper &&
    !companionOpen &&
    hushed !== slide._id &&
    (unread || (!locked && (stalled || slideMisses > 0)));
  const callout = unread && lastFromThem ? lastFromThem.text : nudge;

  const openCompanion = () => {
    setCompanionOpen(true);
    // opening is answering the callout, so it goes without needing the x
    setHushed(slide._id);
    if (lastFromThem) setSeen(lastFromThem.text);
  };

  // getting it wrong hands straight over to Lyra rather than dumping the
  // canned explanation - she has to draw it out of them instead
  const askWhy = () => {
    setSeed("I got this wrong. Why?");
    openCompanion();
  };

  const advance = async () => {
    setShowWhy(false);
    setVerdict(null);
    if (!isLast) {
      play("swipe");
      setIndex(index + 1);
      void markPlace({ lessonId, index: index + 1 });
      return;
    }

    setBusy(true);
    try {
      await completeLesson({ lessonId });
      play("finish");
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
      if (out.sealed) {
        play("tap");
        setBusy(false);
        await advance();
        return;
      }
      play(out.correct ? "correct" : "wrong");
      setVerdict({ slideId: slide._id, ...out });
      setSessionXp(sessionXp + out.xp);
      if (!out.correct) {
        setMisses({ ...misses, [slide._id]: slideMisses + 1 });
      }
    } catch {
      setErr("couldn't check that answer - try again");
    } finally {
      setBusy(false);
    }
  };

  // their answer stays put - it's nearly right more often than not, and
  // wiping it makes them redo the parts they already had
  const retry = () => {
    setVerdict(null);
    setShowWhy(false);
  };

  return (
    <div className="min-h-screen bg-[#141412] text-[#f5f4ef]">
      <LessonProgressBar
        onBack={
          index > 0
            ? () => {
                play("back");
                setVerdict(null);
                setShowWhy(false);
                setIndex(index - 1);
              }
            : null
        }
        // forward only walks back over ground already covered - the Check
        // button is still the only way past a slide you haven't answered
        onForward={
          index < data.slides.length - 1 && (paper || solved.has(slide._id))
            ? () => {
                play("swipe");
                setVerdict(null);
                setShowWhy(false);
                setIndex(index + 1);
              }
            : null
        }
        onClose={() => setLeaving(true)}
        onRestart={
          data.resumeIndex && data.resumeIndex > 0
            ? async () => {
                await restartLesson({ lessonId });
                await endCompanion({ lessonId });
                setIndex(0);
                setResponses({});
                setVerdict(null);
              }
            : null
        }
        total={data.slides.length}
        current={paper ? index : index + (shown?.correct ? 1 : 0)}
        xp={paper ? null : sessionXp}
      />

      <div className="mx-auto w-full max-w-3xl px-5 pb-64 pt-10">
        <SlideView
          body={slide.body}
          res={res}
          locked={locked || busy}
          onChange={(next) => setResponses({ ...responses, [slide._id]: next })}
        />

        {/* sits under the answer it undoes - the dimmed widget above already
            says it's locked, this just gives a way out */}
        {widget && locked && !shown && (
          <div className="mt-5 flex justify-center">
            <button
              type="button"
              onClick={() => {
                setResponses({ ...responses, [slide._id]: emptyResponse(widget) });
                setRetrying({ ...retrying, [slide._id]: true });
              }}
              className="rounded-full px-4 py-2 text-sm font-semibold text-[#f5f4ef]/40 transition-colors hover:text-[#f5f4ef]/80"
            >
              Try again
            </button>
          </div>
        )}
        {err && <p className="mt-6 text-sm text-red-400">{err}</p>}
      </div>

      {shown ? (
        <LessonVerdictBar
          correct={shown.correct}
          xp={shown.xp}
          explanation={shown.explanation}
          showWhy={showWhy}
          onWhy={() => setShowWhy(true)}
          onAsk={askWhy}
          onNext={shown.correct ? advance : retry}
          nextLabel={
            shown.correct ? (isLast ? "Finish" : "Continue") : "Try again"
          }
          busy={busy}
        />
      ) : (
        <div className="fixed inset-x-0 bottom-0 z-40 bg-[#141412]/80 backdrop-blur-xl">
          <div className="mx-auto w-full max-w-lg px-5 pb-6 pt-4">
            {calling && (
              <CompanionCallout
                text={callout}
                unread={unread}
                onOpen={openCompanion}
                onDismiss={() => setHushed(slide._id)}
              />
            )}
            <div className="flex items-center gap-3">
              <div className="size-16 shrink-0" aria-hidden />
              {widget && !locked ? (
                <button
                  type="button"
                  onClick={check}
                  disabled={!isAnswered(res) || busy}
                  className="flex-1 rounded-full border-b-4 border-black/25 bg-primary py-4 font-bold text-[#141412] transition-opacity disabled:border-transparent disabled:bg-white/10 disabled:text-[#f5f4ef]/40"
                >
                  {paper ? (isLast ? "Hand in" : "Next") : "Check"}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={advance}
                  disabled={busy}
                  className="flex-1 rounded-full border-b-4 border-black/25 bg-primary py-4 font-bold text-[#141412] disabled:opacity-60"
                >
                  {isLast ? "Finish" : "Continue"}
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      <AlertDialog open={leaving} onOpenChange={setLeaving}>
        <AlertDialogContent className="dark">
          <AlertDialogHeader>
            <AlertDialogTitle>Leave this lesson?</AlertDialogTitle>
            <AlertDialogDescription>
              We&apos;ll remember which slide you got to, but your chat with Lyra
              goes away.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Stay</AlertDialogCancel>
            <AlertDialogAction onClick={() => router.push(courseHref)}>
              Leave
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* nobody helps you through a paper */}
      {!paper && (
        <>
          <div
            className="pointer-events-none fixed inset-x-0 z-[60] mx-auto w-full max-w-lg px-5 transition-[bottom] duration-300 ease-out"
            style={{
              bottom: companionOpen ? "calc(92dvh - 10.25rem)" : "1.35rem",
            }}
          >
            <CompanionOrb
              size={companionOpen ? 72 : 64}
              pulsing={calling}
              onClick={() =>
                companionOpen ? setCompanionOpen(false) : openCompanion()
              }
              className="pointer-events-auto cursor-pointer"
            />
          </div>

          <CompanionSheet
            slideId={slide._id}
            open={companionOpen}
            starters={starters(slide.body, slideMisses)}
            seed={seed}
            onOpenChange={(next) => {
              setCompanionOpen(next);
              if (!next) setSeed(null);
            }}
          />
        </>
      )}
    </div>
  );
}
