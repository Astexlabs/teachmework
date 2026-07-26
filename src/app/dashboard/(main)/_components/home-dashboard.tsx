"use client";

import {
  FlashIcon,
  SearchIcon,
  SecurityLockIcon,
  Tick02Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useMutation, useQuery } from "convex/react";
import { useMemo, useState } from "react";

import { courseIcon } from "#/lib/course-icons";
import { api } from "#/server/convex/_generated/api";
import { Id } from "#/server/convex/_generated/dataModel";

const LEAGUE_XP_GOAL = 175;

export default function HomeDashboard() {
  const [now] = useState(() => Date.now());
  const data = useQuery(api.learning.home, { now });
  const completeLesson = useMutation(api.learning.completeLesson);
  const [selectedCourseId, setSelectedCourseId] =
    useState<Id<"learningCourses"> | null>(null);

  const activeCourse = useMemo(() => {
    if (!data) return null;
    const wanted = selectedCourseId ?? data.recommendedCourseId;
    return (
      data.courses.find((c) => c._id === wanted) ?? data.courses[0] ?? null
    );
  }, [data, selectedCourseId]);

  if (data === undefined) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#141412]">
        <div className="size-8 animate-spin rounded-full border-2 border-white/20 border-t-white" />
      </div>
    );
  }

  if (data === null || !activeCourse) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#141412] px-6 text-center text-[#f5f4ef]/60">
        No courses yet - check back soon.
      </div>
    );
  }

  const nextLesson = activeCourse.lessons.find((l) => !l.done);

  return (
    <div className="min-h-screen bg-[#141412] text-[#f5f4ef]">
      <main className="grid gap-6 p-6 lg:grid-cols-[360px_1fr] lg:gap-10 lg:p-12 max-w-6xl  mx-auto ">
        <aside className="flex flex-col gap-4">
          <div className="flex items-center gap-3 rounded-full border-2 border-white/10 bg-white/5 pr-2 pl-5 py-1.5">
            <HugeiconsIcon
              icon={SearchIcon}
              size={22}
              strokeWidth={2.2}
              className="text-[#f5f4ef]/50"
            />
            <input
              type="search"
              placeholder="What do you want to learn?"
              className="flex-1 bg-transparent font-semibold outline-none placeholder:text-[#f5f4ef]/40"
            />
            <span className="text-base font-semibold text-[#f5f4ef]/40 h-10 flex items-center justify-center bg-muted rounded-full px-4">
              Ask
            </span>
          </div>

          <div className="rounded-4xl border-2 border-white/10 p-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1 text-5xl font-black ">
                {data.xp}
                <HugeiconsIcon
                  icon={FlashIcon}
                  size={32}
                  className="fill-[#a3e635] text-[#a3e635]"
                  strokeWidth={2}
                />
              </div>
            </div>
            {data.streak === 0 ? (
              <p className="mt-2 text-sm text-[#f5f4ef]/60">
                Solve 3 problems to start a streak
              </p>
            ) : (
              <p className="mt-2 text-sm text-[#f5f4ef]/60">
                {data.streak} day{data.streak === 1 ? "" : "s"} in a row - keep
                it up
              </p>
            )}
            <div className="mt-5 flex justify-between">
              {data.weekDays.map((d, i) => (
                <div key={i} className="flex flex-col items-center gap-2">
                  <div
                    className={`flex size-9 items-center justify-center rounded-full border-2 transition-colors ${
                      d.done
                        ? "border-[#a3e635] bg-[#a3e635]/20 text-[#a3e635]"
                        : d.isToday
                          ? "border-white/40 text-[#f5f4ef]/70"
                          : "border-white/10 text-[#f5f4ef]/30"
                    }`}
                  >
                    <HugeiconsIcon icon={FlashIcon} size={14} strokeWidth={2} />
                  </div>
                  <span className="text-xs text-[#f5f4ef]/40">{d.label}</span>
                </div>
              ))}
            </div>
          </div>

          {/* <Link
            href="/#plans"
            className="block rounded-4xl border-2 border-muted bg-linear-to-br from-indigo-500/10 via-fuchsia-500/5 to-amber-400/5 p-6 transition-colors hover:border-white/20"
          >
            <p className="font-medium">
              Unlock all learning with Premium to get smarter, faster
            </p>
            <div className="mt-4 rounded-full bg-linear-to-r from-indigo-400 via-fuchsia-400 to-amber-300 py-3 text-center text-sm font-semibold text-[#141412]">
              Explore Premium
            </div>
          </Link> */}

          <div className="rounded-4xl border-2 border-white/10 p-6">
            <p className="font-semibold uppercase tracking-wide text-[#f5f4ef]/50">
              Unlock Leagues
            </p>
            <p className="mt-2 text-sm text-[#f5f4ef]/40">
              {Math.min(data.xp, LEAGUE_XP_GOAL)} of {LEAGUE_XP_GOAL} XP
            </p>
            <div className="mt-3 h-3.5 rounded-full bg-white/10">
              <div
                className="h-full rounded-full bg-[#a3e635]"
                style={{
                  width: `${Math.min(100, (data.xp / LEAGUE_XP_GOAL) * 100)}%`,
                }}
              />
            </div>
          </div>
        </aside>

        <section className="flex flex-col gap-4">
          <div className="rounded-[2.5rem] border-2 border-white/10 p-8">
            <div className="flex flex-col items-center text-center">
              <span className="rounded-full bg-orange-400/15 px-4 py-1 text-xs font-semibold uppercase tracking-wide text-orange-400">
                {activeCourse.done ? "Completed" : "Recommended"}
              </span>
              <h2 className="mt-4 text-2xl font-bold">{activeCourse.title}</h2>
              <p className="mt-1 text-xs font-semibold uppercase tracking-wide text-[#f5f4ef]/40">
                Level {activeCourse.level}
              </p>
              {activeCourse.description && (
                <p className="mt-3 max-w-sm text-sm text-[#f5f4ef]/60">
                  {activeCourse.description}
                </p>
              )}

              <div
                className="mt-6 flex size-32 items-center justify-center rounded-3xl text-[#141412]"
                style={{ backgroundColor: data.path.tint }}
              >
                <HugeiconsIcon
                  icon={courseIcon(data.path.icon)}
                  size={56}
                  strokeWidth={1.5}
                />
              </div>
            </div>

            <div className="mt-8 flex flex-col gap-2">
              {activeCourse.lessons.slice(0, 3).map((lesson, i) => {
                const locked = i > 0 && !activeCourse.lessons[i - 1].done;
                return (
                  <button
                    key={lesson._id}
                    type="button"
                    disabled={locked || lesson.done}
                    onClick={() => completeLesson({ lessonId: lesson._id })}
                    className={`flex items-center gap-3 rounded-2xl border px-4 py-3 text-left text-sm transition-colors ${
                      lesson.done
                        ? "border-white/10 bg-white/5 text-[#f5f4ef]/50"
                        : locked
                          ? "border-white/5 text-[#f5f4ef]/30"
                          : "border-white/15 hover:bg-white/5"
                    }`}
                  >
                    <span
                      className={`flex size-6 shrink-0 items-center justify-center rounded-full border ${
                        lesson.done
                          ? "border-[#a3e635] bg-[#a3e635] text-[#141412]"
                          : "border-white/20"
                      }`}
                    >
                      {lesson.done ? (
                        <HugeiconsIcon
                          icon={Tick02Icon}
                          size={13}
                          strokeWidth={2.5}
                        />
                      ) : locked ? (
                        <HugeiconsIcon icon={SecurityLockIcon} size={12} />
                      ) : null}
                    </span>
                    {lesson.title}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              disabled={!nextLesson}
              onClick={() =>
                nextLesson && completeLesson({ lessonId: nextLesson._id })
              }
              className="mt-6 w-full rounded-full bg-orange-500 py-4 text-sm font-semibold text-white transition-colors hover:bg-orange-400 disabled:opacity-40"
            >
              {nextLesson ? "Start" : "Course complete"}
            </button>
          </div>

          <div className="flex gap-3 overflow-x-auto pb-1 justify-center">
            {data.courses.map((c) => (
              <button
                key={c._id}
                type="button"
                onClick={() => setSelectedCourseId(c._id)}
                className={`flex w-24 h-16 shrink-0 items-center justify-center rounded-2xl border-2  transition-colors ${
                  c._id === activeCourse._id
                    ? "border-orange-400 bg-orange-400/10"
                    : "border-white/10 hover:bg-white/10 bg-white/5"
                }`}
              >
                <HugeiconsIcon
                  icon={c.done ? Tick02Icon : courseIcon(data.path.icon)}
                  size={22}
                  className={c.done ? "text-[#a3e635]" : "text-[#f5f4ef]/60"}
                />
              </button>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
