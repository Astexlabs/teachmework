import { v } from "convex/values";

import { gradeSlide } from "../../lib/lessons/grade";
import { slideBody, slideResponse } from "../../lib/lessons/schema";
import { mutation, query, QueryCtx } from "./_generated/server";
import { Doc, Id } from "./_generated/dataModel";

const DAY_MS = 24 * 60 * 60 * 1000;
const XP_PER_LESSON = 10;
const WEEKDAY_LABELS = ["Su", "M", "T", "W", "Th", "F", "S"];

// The whole trust boundary: slides leave the server through here and nowhere
// else, so `grader` can never ride along.
const publicSlide = (slide: Doc<"learningSlides">) => ({
  _id: slide._id,
  order: slide.order,
  body: slide.body,
});

async function completionsForCurrentUser(ctx: QueryCtx) {
  const identity = await ctx.auth.getUserIdentity();
  if (!identity) return [];
  return ctx.db
    .query("learningProgress")
    .withIndex("by_clerk", (q) => q.eq("clerkId", identity.subject))
    .collect();
}

async function attemptsForCurrentUser(ctx: QueryCtx) {
  const identity = await ctx.auth.getUserIdentity();
  if (!identity) return [];
  return ctx.db
    .query("learningAttempts")
    .withIndex("by_clerk", (q) => q.eq("clerkId", identity.subject))
    .collect();
}

function streakAndXp(
  completions: Doc<"learningProgress">[],
  attempts: Doc<"learningAttempts">[],
  now: number,
) {
  const dayStart = (ms: number) => {
    const d = new Date(ms);
    return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  };
  const todayStart = dayStart(now);
  const hasCompletionOn = (start: number) =>
    completions.some((c) => c.completedAt >= start && c.completedAt < start + DAY_MS);

  const weekDays = Array.from({ length: 7 }, (_, i) => {
    const start = todayStart - (6 - i) * DAY_MS;
    return {
      label: WEEKDAY_LABELS[new Date(start).getDay()],
      done: hasCompletionOn(start),
      isToday: i === 6,
    };
  });

  let streak = 0;
  while (hasCompletionOn(todayStart - streak * DAY_MS)) streak++;

  const slideXp = attempts.reduce((sum, a) => sum + a.xpAwarded, 0);
  return {
    xp: completions.length * XP_PER_LESSON + slideXp,
    streak,
    weekDays,
  };
}

// Full catalog: every learning path with its courses, for the courses page.
export const paths = query({
  args: {},
  handler: async (ctx) => {
    const paths = await ctx.db.query("learningPaths").withIndex("by_order").order("asc").collect();

    return Promise.all(
      paths.map(async (path) => {
        const courses = await ctx.db
          .query("learningCourses")
          .withIndex("by_path", (q) => q.eq("pathId", path._id))
          .collect();
        courses.sort((a, b) => a.order - b.order);
        return { ...path, courses };
      }),
    );
  },
});

// Lightweight stats for chrome that appears on every dashboard page (the
// shared header) - avoids every page needing to pull the full home payload
// just to show the streak/xp pills.
export const stats = query({
  args: { now: v.number() },
  handler: async (ctx, { now }) => {
    const completions = await completionsForCurrentUser(ctx);
    const attempts = await attemptsForCurrentUser(ctx);
    const { xp, streak } = streakAndXp(completions, attempts, now);
    return { xp, streak };
  },
});

export const home = query({
  args: { now: v.number() },
  handler: async (ctx, { now }) => {
    const path = await ctx.db.query("learningPaths").withIndex("by_order").order("asc").first();
    if (!path) return null;

    const courses = await ctx.db
      .query("learningCourses")
      .withIndex("by_path", (q) => q.eq("pathId", path._id))
      .collect();
    courses.sort((a, b) => a.order - b.order);

    const lessonsByCourse = new Map<string, Doc<"learningLessons">[]>();
    for (const course of courses) {
      const lessons = await ctx.db
        .query("learningLessons")
        .withIndex("by_course", (q) => q.eq("courseId", course._id))
        .collect();
      lessons.sort((a, b) => a.order - b.order);
      lessonsByCourse.set(course._id, lessons);
    }

    const completions = await completionsForCurrentUser(ctx);
    const completedLessonIds = new Set(completions.map((c) => c.lessonId));

    const courseSummaries = courses.map((course, i) => {
      const lessons = lessonsByCourse.get(course._id) ?? [];
      const done = lessons.length > 0 && lessons.every((l) => completedLessonIds.has(l._id));
      return { course, lessons, done, level: i + 1 };
    });

    const recommended = courseSummaries.find((c) => !c.done) ?? courseSummaries[courseSummaries.length - 1];

    const attempts = await attemptsForCurrentUser(ctx);
    const { xp, streak, weekDays } = streakAndXp(completions, attempts, now);

    return {
      path: { title: path.title, category: path.category, icon: path.icon, tint: path.tint },
      xp,
      streak,
      weekDays,
      recommendedCourseId: recommended?.course._id ?? null,
      courses: courseSummaries.map((c) => ({
        _id: c.course._id,
        title: c.course.title,
        description: c.course.description,
        level: c.level,
        done: c.done,
        lessons: c.lessons.map((l) => ({
          _id: l._id,
          title: l.title,
          kind: l.kind,
          done: completedLessonIds.has(l._id),
        })),
      })),
    };
  },
});

// Takes either a real doc id or the slug (title with dashes) so old links and
// the new slug-based ones both resolve.
async function resolveCourse(ctx: QueryCtx, idOrSlug: string) {
  const asId = ctx.db.normalizeId("learningCourses", idOrSlug);
  if (asId) return ctx.db.get(asId);
  return ctx.db
    .query("learningCourses")
    .withIndex("by_slug", (q) => q.eq("slug", idOrSlug))
    .unique();
}

function curatedSlides(ctx: QueryCtx, lessonId: Id<"learningLessons">) {
  return ctx.db
    .query("learningSlides")
    .withIndex("by_lesson_source", (q) =>
      q.eq("lessonId", lessonId).eq("source", "curated"),
    )
    .collect();
}

export const course = query({
  args: { idOrSlug: v.string() },
  handler: async (ctx, { idOrSlug }) => {
    const course = await resolveCourse(ctx, idOrSlug);
    if (!course) return null;

    const path = await ctx.db.get(course.pathId);

    const levels = await ctx.db
      .query("learningLevels")
      .withIndex("by_course", (q) => q.eq("courseId", course._id))
      .collect();
    levels.sort((a, b) => a.order - b.order);

    const completions = await completionsForCurrentUser(ctx);
    const completedLessonIds = new Set(completions.map((c) => c.lessonId));

    const levelsWithLessons = await Promise.all(
      levels.map(async (level) => {
        const lessons = await ctx.db
          .query("learningLessons")
          .withIndex("by_level", (q) => q.eq("levelId", level._id))
          .collect();
        lessons.sort((a, b) => a.order - b.order);
        return {
          ...level,
          lessons: lessons.map((l) => ({ ...l, done: completedLessonIds.has(l._id) })),
        };
      }),
    );

    let nextCourse = null;
    if (path) {
      const pathCourses = await ctx.db
        .query("learningCourses")
        .withIndex("by_path", (q) => q.eq("pathId", path._id))
        .collect();
      pathCourses.sort((a, b) => a.order - b.order);
      const idx = pathCourses.findIndex((c) => c._id === course._id);
      const next = idx >= 0 ? pathCourses[idx + 1] : undefined;
      if (next) {
        nextCourse = { title: next.title, description: next.description, slug: next.slug };
      }
    }

    return { course, path, levels: levelsWithLessons, nextCourse };
  },
});

// The lesson player. Slides go out through publicSlide() so the answer key
// stays here; the courseIdOrSlug check stops a lesson from being opened under
// a course it doesn't belong to.
export const lesson = query({
  args: {
    courseIdOrSlug: v.string(),
    lessonId: v.id("learningLessons"),
  },
  returns: v.union(
    v.null(),
    v.object({
      lesson: v.object({
        _id: v.id("learningLessons"),
        title: v.string(),
        kind: v.union(
          v.literal("lesson"),
          v.literal("quiz"),
          v.literal("review"),
        ),
        done: v.boolean(),
      }),
      course: v.object({
        _id: v.id("learningCourses"),
        title: v.string(),
        slug: v.string(),
        tint: v.string(),
      }),
      slides: v.array(
        v.object({
          _id: v.id("learningSlides"),
          order: v.number(),
          body: slideBody,
        }),
      ),
      solvedSlideIds: v.array(v.id("learningSlides")),
      nextLessonId: v.union(v.id("learningLessons"), v.null()),
    }),
  ),
  handler: async (ctx, { courseIdOrSlug, lessonId }) => {
    const course = await resolveCourse(ctx, courseIdOrSlug);
    if (!course) return null;

    const lesson = await ctx.db.get(lessonId);
    if (!lesson || lesson.courseId !== course._id) return null;

    const path = await ctx.db.get(course.pathId);
    const slides = await curatedSlides(ctx, lessonId);

    const siblings = await ctx.db
      .query("learningLessons")
      .withIndex("by_course", (q) => q.eq("courseId", course._id))
      .collect();
    siblings.sort((a, b) => a.order - b.order);
    const idx = siblings.findIndex((l) => l._id === lessonId);
    const nextLessonId = siblings[idx + 1]?._id ?? null;

    const identity = await ctx.auth.getUserIdentity();
    const attempts = identity
      ? await ctx.db
          .query("learningAttempts")
          .withIndex("by_clerk_lesson", (q) =>
            q.eq("clerkId", identity.subject).eq("lessonId", lessonId),
          )
          .collect()
      : [];
    const completions = await completionsForCurrentUser(ctx);

    return {
      lesson: {
        _id: lesson._id,
        title: lesson.title,
        kind: lesson.kind,
        done: completions.some((c) => c.lessonId === lessonId),
      },
      course: {
        _id: course._id,
        title: course.title,
        slug: course.slug,
        tint: path?.tint ?? "#a3e635",
      },
      slides: slides.map(publicSlide),
      solvedSlideIds: [
        ...new Set(attempts.filter((a) => a.correct).map((a) => a.slideId)),
      ],
      nextLessonId,
    };
  },
});

export const submitSlide = mutation({
  args: {
    slideId: v.id("learningSlides"),
    response: slideResponse,
  },
  returns: v.object({
    correct: v.boolean(),
    xp: v.number(),
    explanation: v.union(v.string(), v.null()),
  }),
  handler: async (ctx, { slideId, response }) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("not signed in");

    const slide = await ctx.db.get(slideId);
    if (!slide) throw new Error("slide not found");
    if (slide.body.kind !== "interactive" || !slide.grader) {
      throw new Error("nothing to grade on this slide");
    }

    const grader = slide.grader;
    const correct = gradeSlide(slide.body.widget, grader.answer, response);

    const prior = await ctx.db
      .query("learningAttempts")
      .withIndex("by_clerk_slide", (q) =>
        q.eq("clerkId", identity.subject).eq("slideId", slideId),
      )
      .collect();

    // first try only - the explanation goes out on a miss too, so paying for a
    // later correct answer would be paying for a hint
    const xp = correct && prior.length === 0 ? grader.xp : 0;

    await ctx.db.insert("learningAttempts", {
      clerkId: identity.subject,
      lessonId: slide.lessonId,
      slideId,
      correct,
      xpAwarded: xp,
      at: Date.now(),
    });

    return { correct, xp, explanation: grader.explanation ?? null };
  },
});

export const completeLesson = mutation({
  args: { lessonId: v.id("learningLessons") },
  returns: v.id("learningProgress"),
  handler: async (ctx, { lessonId }) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("not signed in");

    const slides = await curatedSlides(ctx, lessonId);
    const gradeable = slides.filter(
      (s) => s.body.kind === "interactive" && s.grader,
    );
    if (gradeable.length > 0) {
      const attempts = await ctx.db
        .query("learningAttempts")
        .withIndex("by_clerk_lesson", (q) =>
          q.eq("clerkId", identity.subject).eq("lessonId", lessonId),
        )
        .collect();
      const solved = new Set(
        attempts.filter((a) => a.correct).map((a) => a.slideId),
      );
      if (gradeable.some((s) => !solved.has(s._id))) {
        throw new Error("answer every question before finishing");
      }
    }

    const existing = await ctx.db
      .query("learningProgress")
      .withIndex("by_clerk_lesson", (q) =>
        q.eq("clerkId", identity.subject).eq("lessonId", lessonId),
      )
      .unique();
    if (existing) return existing._id;

    return ctx.db.insert("learningProgress", {
      clerkId: identity.subject,
      lessonId,
      completedAt: Date.now(),
    });
  },
});
