"use client";

import { SignInButton } from "@clerk/nextjs";
import {
  ChevronLeft,
  HelpCircleIcon,
  Medal01Icon,
  Tick02Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useConvexAuth, useQuery } from "convex/react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { use, useEffect, useMemo, useRef, useState } from "react";

import { DashboardHeader } from "#/components/shared/dashboard-header";
import { courseIcon } from "#/lib/course-icons";
import { api } from "#/server/convex/_generated/api";
import { Id } from "#/server/convex/_generated/dataModel";

const NODE_JUSTIFY = [
  "justify-start",
  "justify-center",
  "justify-end",
  "justify-center",
];

type LessonWithDone = {
  _id: Id<"learningLessons">;
  title: string;
  kind: "lesson" | "quiz" | "review";
  order: number;
  done: boolean;
};

function lessonIcon(kind: LessonWithDone["kind"], pathIcon: string) {
  if (kind === "review") return Medal01Icon;
  if (kind === "quiz") return HelpCircleIcon;
  return courseIcon(pathIcon);
}

export default function CoursePage({
  params,
}: {
  params: Promise<{ courseId: string }>;
}) {
  const { courseId } = use(params);
  const { isAuthenticated } = useConvexAuth();
  const data = useQuery(api.learning.course, { idOrSlug: courseId });
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [selectedLessonId, setSelectedLessonId] =
    useState<Id<"learningLessons"> | null>(null);
  const [heroCollapsed, setHeroCollapsed] = useState(false);
  const [actionCardHidden, setActionCardHidden] = useState(false);
  const heroIconRef = useRef<HTMLDivElement | null>(null);
  const nodeRefs = useRef(new Map<string, HTMLElement>());
  const levelRefs = useRef(new Map<string, HTMLElement>());
  const hideDebounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastScrollYRef = useRef(0);
  const didScrollToLevelParam = useRef(false);

  const flatLessons = useMemo(
    () => (data ? data.levels.flatMap((l) => l.lessons) : []),
    [data],
  );
  const trailPosition = useMemo(() => {
    const map = new Map<Id<"learningLessons">, number>();
    flatLessons.forEach((l, i) => map.set(l._id, i));
    return map;
  }, [flatLessons]);
  const nextUpId = flatLessons.find((l) => !l.done)?._id ?? null;
  const selected =
    flatLessons.find((l) => l._id === selectedLessonId) ??
    flatLessons.find((l) => l._id === nextUpId) ??
    flatLessons[0] ??
    null;

  useEffect(() => {
    const el = heroIconRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => setHeroCollapsed(!entry.isIntersecting),
      { rootMargin: "-56px 0px 0px 0px", threshold: 0 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [data]);

  useEffect(() => {
    if (didScrollToLevelParam.current || !data) return;
    const levelParam = searchParams.get("level");
    if (!levelParam) return;
    didScrollToLevelParam.current = true;
    levelRefs.current
      .get(levelParam)
      ?.scrollIntoView({ behavior: "auto", block: "start" });
  }, [data, searchParams]);

  const focusLevel = (levelId: string) => {
    router.replace(`${pathname}?level=${levelId}`, { scroll: false });
    levelRefs.current
      .get(levelId)
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  useEffect(() => {
    lastScrollYRef.current = window.scrollY;
    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        const y = window.scrollY;
        const delta = y - lastScrollYRef.current;
        if (Math.abs(delta) > 10) {
          const scrollingDown = !selectedLessonId && delta > 0 && y > 120;
          if (scrollingDown) {
            if (!hideDebounceRef.current) {
              hideDebounceRef.current = setTimeout(() => {
                setActionCardHidden(true);
                hideDebounceRef.current = null;
              }, 280);
            }
          } else {
            if (hideDebounceRef.current) {
              clearTimeout(hideDebounceRef.current);
              hideDebounceRef.current = null;
            }
            setActionCardHidden(false);
          }
          lastScrollYRef.current = y;
        }
        ticking = false;
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (hideDebounceRef.current) clearTimeout(hideDebounceRef.current);
    };
  }, [selectedLessonId]);

  useEffect(() => {
    if (!selectedLessonId) return;
    const onPointerDown = (e: PointerEvent) => {
      const target = e.target;
      if (!(target instanceof Element)) return;
      if (
        target.closest("[data-lesson-id]") ||
        target.closest("[data-action-card]")
      ) {
        return;
      }
      setSelectedLessonId(null);
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [selectedLessonId]);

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
        course not found
      </div>
    );
  }

  const { course, path, levels } = data;

  const actionState = !selected
    ? null
    : selected.done
      ? "done"
      : selected._id === nextUpId
        ? "start"
        : "jump";

  const lessonHref = selected
    ? `/courses/${courseId}/lessons/${selected._id}`
    : "";

  return (
    <div className="relative min-h-screen bg-[#141412] text-[#f5f4ef]">
      <DashboardHeader
        left={
          <Link
            href="/courses"
            className="flex size-10 items-center justify-center rounded-full hover:bg-white/5"
          >
            <HugeiconsIcon icon={ChevronLeft} size={32} />
          </Link>
        }
        center={
          <div
            className={`flex items-center gap-2 transition-opacity duration-200 ${
              heroCollapsed ? "opacity-100" : "pointer-events-none opacity-0"
            }`}
          >
            {path && (
              <div
                className="flex size-8 items-center justify-center rounded-lg text-[#141412]"
                style={{ backgroundColor: path.tint }}
              >
                <HugeiconsIcon
                  icon={courseIcon(path.icon)}
                  size={16}
                  strokeWidth={1.5}
                />
              </div>
            )}
            <span className="text-sm font-semibold">{course.title}</span>
          </div>
        }
        showMenu={false}
      />

      <div className="pointer-events-none fixed inset-x-0 top-14 z-10 h-44 backdrop-blur-xl mask-[linear-gradient(to_bottom,black,transparent)]" />

      <div className="mx-auto w-full max-w-lg px-4 pb-28">
        <div className="flex flex-col items-center pb-4 pt-24 text-center">
          {path && (
            <div
              ref={heroIconRef}
              className="flex size-20 items-center justify-center rounded-3xl text-[#141412]"
              style={{ backgroundColor: path.tint }}
            >
              <HugeiconsIcon
                icon={courseIcon(path.icon)}
                size={40}
                strokeWidth={1.5}
              />
            </div>
          )}
          <h1 className="mt-4 text-xl font-bold">{course.title}</h1>
          {course.description && (
            <p className="mt-1 text-sm max-w-[240px] text-[#f5f4ef]/50">
              {course.description}
            </p>
          )}
          <p className="mt-3 text-xs font-medium uppercase tracking-wide text-[#f5f4ef]/30">
            {flatLessons.length} Lessons
          </p>
        </div>

        {levels.map((level, levelIdx) => (
          <section
            key={level._id}
            ref={(el) => {
              if (el) levelRefs.current.set(level._id, el);
              else levelRefs.current.delete(level._id);
            }}
            className="mt-8 scroll-mt-20"
          >
            <button
              type="button"
              onClick={() => focusLevel(level._id)}
              className="sticky top-20 z-20 mx-auto block w-full max-w-md rounded-3xl border-2 border-muted border-b-6 bg-[#141412] px-6 py-2.5 cursor-pointer text-center"
            >
              <p className="font-bold uppercase tracking-wide text-primary/60">
                Level {levelIdx + 1}
              </p>
              <p className="font-semibold text-sm">{level.title}</p>
            </button>

            <div className="flex flex-col items-center gap-12 py-16">
              {level.lessons.map((lesson) => {
                const globalIdx = trailPosition.get(lesson._id) ?? 0;
                const justify = NODE_JUSTIFY[globalIdx % NODE_JUSTIFY.length];
                const isSelected = selected?._id === lesson._id;
                const isActive = !lesson.done && lesson._id === nextUpId;
                return (
                  <button
                    key={lesson._id}
                    ref={(el) => {
                      if (el) nodeRefs.current.set(lesson._id, el);
                      else nodeRefs.current.delete(lesson._id);
                    }}
                    data-lesson-id={lesson._id}
                    className={`flex items-center gap-5 py-4 w-full max-w-sm ${justify}`}
                    type="button"
                    onClick={() => {
                      setSelectedLessonId(lesson._id);
                      nodeRefs.current.get(lesson._id)?.scrollIntoView({
                        behavior: "smooth",
                        block: "center",
                      });
                    }}
                  >
                    <div
                      className={`flex size-20 shrink-0 items-center justify-center border-4 border-b-[10px] rounded-full transition-all perspective-dramatic ${
                        lesson.done
                          ? "bg-primary text-[#141412] border-primary/60 shadow-[0_0_24px_4px_rgba(163,230,53,0.35)]"
                          : isSelected
                            ? "bg-white/10 text-white border-blue-600 ring ring-blue-500 shadow-[0_0_52px_8px_rgba(96,140,255,0.45)]"
                            : isActive
                              ? "bg-white/10 text-primary border-primary"
                              : "bg-white/5 text-[#f5f4ef]/40"
                      }`}
                    >
                      <HugeiconsIcon
                        icon={
                          lesson.done
                            ? Tick02Icon
                            : lessonIcon(lesson.kind, path?.icon ?? "")
                        }
                        size={28}
                        strokeWidth={2.2}
                      />
                    </div>
                    <span
                      className={`text-sm font-medium max-w-[120px] text-left ${
                        isSelected
                          ? "text-white"
                          : isActive
                            ? "text-[#f5f4ef]"
                            : lesson.done
                              ? "text-[#f5f4ef]/70"
                              : "text-muted-foreground"
                      }`}
                    >
                      {lesson.title}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>
        ))}

        {data.nextCourse && (
          <div className="mt-16 flex flex-col items-center text-center">
            <p className="text-xs font-bold uppercase tracking-wide text-[#f5f4ef]/40">
              Up Next
            </p>
            <div className="mt-3 w-full border-dashed border-t-2 border-white/10 max-w-md" />

            <h2 className="mt-8 text-2xl font-bold">{data.nextCourse.title}</h2>
            {data.nextCourse.description && (
              <p className="mt-3 max-w-xs text-sm text-[#f5f4ef]/50">
                {data.nextCourse.description}
              </p>
            )}

            <Link
              href={`/courses/${data.nextCourse.slug}`}
              className="mt-6 w-full max-w-md rounded-full border-b-4 border-black/30 bg-white/10 py-3.5 text-sm font-semibold transition-colors hover:bg-white/15"
            >
              Jump ahead
            </Link>
          </div>
        )}
      </div>

      {selected && actionState && (
        <>
          <div
            className={`pointer-events-none fixed inset-x-0 bottom-0 z-40 h-36 backdrop-blur-2xl mask-[linear-gradient(to_top,black,transparent)] md:hidden transition-transform duration-300 ease-out ${
              actionCardHidden
                ? "translate-y-[calc(100%+1rem)]"
                : "translate-y-0"
            }`}
          />
          <div
            data-action-card
            className={`fixed inset-x-0 bottom-4 z-40 transition-transform duration-300 ease-out ${
              actionCardHidden
                ? "translate-y-[calc(100%+1rem)]"
                : "translate-y-0"
            }`}
          >
            <div className="mx-auto w-full max-w-md px-4">
              <div className="rounded-4xl border-2 border-white/10 bg-[#1c1c1a] p-5">
                <p className="text-center font-semibold">{selected.title}</p>
                {actionState === "done" ? (
                  <div className="mt-4 flex items-center justify-center gap-2 rounded-full bg-white/5 py-3.5 text-sm font-medium text-[#f5f4ef]/50">
                    <HugeiconsIcon
                      icon={Tick02Icon}
                      size={16}
                      className="text-primary"
                    />
                    Completed
                  </div>
                ) : !isAuthenticated ? (
                  <SignInButton mode="modal">
                    <button className="mt-4 w-full rounded-full bg-primary py-3.5 text-sm font-semibold text-[#141412] transition-opacity hover:opacity-90">
                      Sign in to start
                    </button>
                  </SignInButton>
                ) : actionState === "start" ? (
                  <Link
                    href={lessonHref}
                    className="mt-4 block w-full rounded-full bg-primary py-3.5 text-center text-sm font-semibold text-[#141412] transition-opacity hover:opacity-90"
                  >
                    Start
                  </Link>
                ) : (
                  <Link
                    href={lessonHref}
                    className="mt-4 block w-full rounded-full bg-linear-to-r from-indigo-400 via-fuchsia-400 to-amber-300 py-3.5 text-center text-sm font-semibold text-[#141412] transition-opacity hover:opacity-90"
                  >
                    Jump here
                  </Link>
                )}
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
