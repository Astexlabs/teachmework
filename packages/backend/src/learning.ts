import { v } from "convex/values";

import { gradeSlide } from "@teachmework/core/lessons/grade";
import { scorePaper } from "@teachmework/core/lessons/score";
import {
  figure,
  slideBody,
  slideResponse,
  widgetConfig,
} from "@teachmework/core/lessons/schema";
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
    const all = await ctx.db.query("learningPaths").withIndex("by_order").order("asc").collect();
    const paths = all.filter((p) => !p.hidden);

    return Promise.all(
      paths.map(async (path) => {
        const courses = await ctx.db
          .query("learningCourses")
          .withIndex("by_path", (q) => q.eq("pathId", path._id))
          .collect();
        // generated side quests belong to one learner and never to the catalog
        const shared = courses.filter((c) => !c.forClerkId);
        shared.sort((a, b) => a.order - b.order);
        return { ...path, courses: shared };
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
    const path = await ctx.db
      .query("learningPaths")
      .withIndex("by_order")
      .order("asc")
      .filter((q) => q.neq(q.field("hidden"), true))
      .first();
    if (!path) return null;

    const all = await ctx.db
      .query("learningCourses")
      .withIndex("by_path", (q) => q.eq("pathId", path._id))
      .collect();
    const courses = all.filter((c) => !c.forClerkId);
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

/**
 * What this learner actually sees: the curated run, with any slide they kept a
 * reworked version of swapped out, plus the lead-ins they kept, in order.
 * Unkept slides are left out on purpose - they only live inside the companion
 * sheet until someone decides to keep them. A fully generated side quest has no
 * curated slides at all, so it falls out of the same path.
 */
async function visibleSlides(
  ctx: QueryCtx,
  lessonId: Id<"learningLessons">,
  clerkId: string | null,
) {
  const curated = await curatedSlides(ctx, lessonId);
  if (!clerkId) return curated.sort((a, b) => a.order - b.order);

  const mine = await ctx.db
    .query("learningSlides")
    .withIndex("by_lesson_for_clerk", (q) =>
      q.eq("lessonId", lessonId).eq("forClerkId", clerkId),
    )
    .collect();

  const kept = mine.filter((s) => s.keptAt !== undefined);
  const variants = new Map(
    kept.filter((s) => s.variantOf).map((s) => [s.variantOf!, s]),
  );

  return [
    ...curated.map((s) => variants.get(s._id) ?? s),
    ...kept.filter((s) => !s.variantOf),
  ].sort((a, b) => a.order - b.order);
}

// a reworded slide and the one it replaces stand in for each other, so keeping
// a variant after you'd already answered the original doesn't re-lock the lesson
function solvedWithVariants(
  slides: Doc<"learningSlides">[],
  attempts: Doc<"learningAttempts">[],
) {
  const solved = new Set(attempts.filter((a) => a.correct).map((a) => a.slideId));
  for (const s of slides) {
    if (s.variantOf && solved.has(s.variantOf)) solved.add(s._id);
    if (s.variantOf && solved.has(s._id)) solved.add(s.variantOf);
  }
  return solved;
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

    // a made-for-you course is a pile of things they asked for, not a
    // syllabus - the page drops levels and sequencing when this is set
    const mine = course.forClerkId != null;

    return { course, path, levels: levelsWithLessons, nextCourse, mine };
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
          v.literal("test"),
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
      pastAnswers: v.array(
        v.object({ slideId: v.id("learningSlides"), response: slideResponse }),
      ),
      nextLessonId: v.union(v.id("learningLessons"), v.null()),
      resumeIndex: v.union(v.number(), v.null()),
    }),
  ),
  handler: async (ctx, { courseIdOrSlug, lessonId }) => {
    const course = await resolveCourse(ctx, courseIdOrSlug);
    if (!course) return null;

    const lesson = await ctx.db.get(lessonId);
    if (!lesson || lesson.courseId !== course._id) return null;

    const path = await ctx.db.get(course.pathId);
    const me = await ctx.auth.getUserIdentity();
    const slides = await visibleSlides(ctx, lessonId, me?.subject ?? null);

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
    const place = identity
      ? await ctx.db
          .query("learningPlace")
          .withIndex("by_clerk_lesson", (q) =>
            q.eq("clerkId", identity.subject).eq("lessonId", lessonId),
          )
          .unique()
      : null;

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
      // what they actually put down, so a solved slide can show it back rather
      // than sitting there empty and dead
      pastAnswers: attempts.flatMap((a) =>
        a.correct && a.response
          ? [{ slideId: a.slideId, response: a.response }]
          : [],
      ),
      nextLessonId,
      resumeIndex: place?.index ?? null,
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
    // true means the answer was recorded and nothing above it is meaningful
    sealed: v.boolean(),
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

    // a paper tells you nothing until it's handed in - not whether you got it
    // right, not the explanation, and hiding it in the client would still put
    // the answer key on the wire
    const lesson = await ctx.db.get(slide.lessonId);
    const sealed = lesson?.kind === "test";

    const prior = await ctx.db
      .query("learningAttempts")
      .withIndex("by_clerk_slide", (q) =>
        q.eq("clerkId", identity.subject).eq("slideId", slideId),
      )
      .collect();

    // first try only - the explanation goes out on a miss too, so paying for a
    // later correct answer would be paying for a hint. a test scores at the
    // end instead, so nothing is awarded per question.
    const xp = !sealed && correct && prior.length === 0 ? grader.xp : 0;

    await ctx.db.insert("learningAttempts", {
      clerkId: identity.subject,
      lessonId: slide.lessonId,
      slideId,
      correct,
      xpAwarded: xp,
      at: Date.now(),
      response,
    });

    // If the companion had a go at this slide, the very next attempt is the
    // honest read on whether it helped. Only the first one counts.
    const lastAdapt = await ctx.db
      .query("learningGenerations")
      .withIndex("by_slide_at", (q) => q.eq("slideId", slide.variantOf ?? slideId))
      .order("desc")
      .first();
    if (lastAdapt && lastAdapt.clerkId === identity.subject && lastAdapt.solvedAfter === undefined) {
      await ctx.db.patch(lastAdapt._id, { solvedAfter: correct });
    }

    if (sealed) return { correct: false, xp: 0, explanation: null, sealed: true };
    return { correct, xp, explanation: grader.explanation ?? null, sealed: false };
  },
});

/**
 * The marked paper. This is the only place a test's answers are ever returned,
 * and only once it has been handed in - before that it gives back nothing.
 */
export const testResults = query({
  args: { lessonId: v.id("learningLessons") },
  returns: v.union(
    v.null(),
    v.object({
      right: v.number(),
      total: v.number(),
      percent: v.number(),
      marks: v.array(
        v.object({
          slideId: v.id("learningSlides"),
          prompt: v.string(),
          correct: v.boolean(),
          explanation: v.union(v.string(), v.null()),
        }),
      ),
    }),
  ),
  handler: async (ctx, { lessonId }) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) return null;

    const lesson = await ctx.db.get(lessonId);
    if (lesson?.kind !== "test") return null;

    const done = await ctx.db
      .query("learningProgress")
      .withIndex("by_clerk_lesson", (q) =>
        q.eq("clerkId", identity.subject).eq("lessonId", lessonId),
      )
      .unique();
    if (!done) return null;

    const slides = await visibleSlides(ctx, lessonId, identity.subject);
    const attempts = await ctx.db
      .query("learningAttempts")
      .withIndex("by_clerk_lesson", (q) =>
        q.eq("clerkId", identity.subject).eq("lessonId", lessonId),
      )
      .collect();

    const marks = slides.flatMap((s) => {
      if (s.body.kind !== "interactive" || !s.grader) return [];
      // their last word on it, not their best
      const mine = attempts.filter((a) => a.slideId === s._id);
      const last = mine.at(-1);
      return [
        {
          slideId: s._id,
          prompt: s.body.prompt,
          correct: last?.correct ?? false,
          explanation: s.grader.explanation ?? null,
        },
      ];
    });

    const { right, total, percent } = scorePaper(marks.map((m) => m.correct));
    return { right, total, percent, marks };
  },
});

export const completeLesson = mutation({
  args: { lessonId: v.id("learningLessons") },
  returns: v.id("learningProgress"),
  handler: async (ctx, { lessonId }) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("not signed in");

    const lesson = await ctx.db.get(lessonId);
    const slides = await visibleSlides(ctx, lessonId, identity.subject);
    const gradeable = slides.filter(
      (s) => s.body.kind === "interactive" && s.grader,
    );

    // getting them wrong is a result, not a reason you can't hand the paper in
    if (gradeable.length > 0 && lesson?.kind !== "test") {
      const attempts = await ctx.db
        .query("learningAttempts")
        .withIndex("by_clerk_lesson", (q) =>
          q.eq("clerkId", identity.subject).eq("lessonId", lessonId),
        )
        .collect();
      const solved = solvedWithVariants(slides, attempts);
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

/** Everything the companion made for this learner, still theirs to undo. */
export const keepGenerated = mutation({
  args: { slideIds: v.array(v.id("learningSlides")) },
  returns: v.null(),
  handler: async (ctx, { slideIds }) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("not signed in");

    const now = Date.now();
    for (const id of slideIds) {
      const slide = await ctx.db.get(id);
      if (!slide || slide.forClerkId !== identity.subject) continue;
      await ctx.db.patch(id, { keptAt: now });
      if (slide.genId) {
        await ctx.db.patch(slide.genId, { verdict: "kept", verdictAt: now });
      }
    }
    return null;
  },
});

export const discardGenerated = mutation({
  args: { slideIds: v.array(v.id("learningSlides")) },
  returns: v.null(),
  handler: async (ctx, { slideIds }) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("not signed in");

    const now = Date.now();
    for (const id of slideIds) {
      const slide = await ctx.db.get(id);
      if (!slide || slide.forClerkId !== identity.subject) continue;
      // the slide goes, the generation row stays - a thumbs-down is worth
      // keeping for training even though the learner never wants to see it again
      if (slide.genId) {
        await ctx.db.patch(slide.genId, { verdict: "discarded", verdictAt: now });
      }
      await ctx.db.delete(id);
    }
    return null;
  },
});

export const sideQuests = query({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) return [];

    const course = await ctx.db
      .query("learningCourses")
      .withIndex("by_for_clerk", (q) => q.eq("forClerkId", identity.subject))
      .first();
    if (!course) return [];

    const lessons = await ctx.db
      .query("learningLessons")
      .withIndex("by_course", (q) => q.eq("courseId", course._id))
      .collect();
    lessons.sort((a, b) => b.order - a.order);

    const completions = await completionsForCurrentUser(ctx);
    const done = new Set(completions.map((c) => c.lessonId));

    return lessons.map((l) => ({
      _id: l._id,
      title: l.title,
      done: done.has(l._id),
      madeAt: l._creationTime,
      href: `/courses/${course.slug}/lessons/${l._id}`,
    }));
  },
});

/**
 * The conversation so far plus any question left hanging, so closing the sheet
 * or reloading picks up exactly where they were. The pending grader stays
 * behind exactly like publicSlide() keeps graders off slides.
 */
export const tutorThread = query({
  args: { slideId: v.id("learningSlides") },
  returns: v.object({
    transcript: v.array(
      v.object({
        from: v.union(v.literal("them"), v.literal("you")),
        text: v.string(),
      }),
    ),
    pending: v.union(
      v.null(),
      v.object({
        prompt: v.string(),
        widget: widgetConfig,
        figure: v.optional(figure),
      }),
    ),
    suggestions: v.array(v.string()),
    // anything the companion made that they haven't kept or binned yet
    unkept: v.array(v.id("learningSlides")),
  }),
  handler: async (ctx, { slideId }) => {
    const empty = { transcript: [], pending: null, suggestions: [], unkept: [] };

    const identity = await ctx.auth.getUserIdentity();
    if (!identity) return empty;

    const slide = await ctx.db.get(slideId);
    if (!slide) return empty;

    // read from the db rather than remembering client-side, so swiping the
    // sheet away mid-decision doesn't strand a slide in limbo
    const mine = await ctx.db
      .query("learningSlides")
      .withIndex("by_lesson_for_clerk", (q) =>
        q.eq("lessonId", slide.lessonId).eq("forClerkId", identity.subject),
      )
      .collect();
    const unkept = mine.filter((s) => s.keptAt === undefined).map((s) => s._id);

    const session = await ctx.db
      .query("learningTutorSessions")
      .withIndex("by_clerk_slide", (q) =>
        q.eq("clerkId", identity.subject).eq("slideId", slideId),
      )
      .filter((q) => q.eq(q.field("status"), "open"))
      .first();
    if (!session) return { ...empty, unkept };

    return {
      transcript: session.transcript ?? [],
      suggestions: session.suggestions ?? [],
      pending: session.pending
        ? {
            prompt: session.pending.prompt,
            widget: session.pending.widget,
            figure: session.pending.figure,
          }
        : null,
      unkept,
    };
  },
});

export const markPlace = mutation({
  args: { lessonId: v.id("learningLessons"), index: v.number() },
  returns: v.null(),
  handler: async (ctx, { lessonId, index }) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) return null;

    const existing = await ctx.db
      .query("learningPlace")
      .withIndex("by_clerk_lesson", (q) =>
        q.eq("clerkId", identity.subject).eq("lessonId", lessonId),
      )
      .unique();

    if (existing) {
      await ctx.db.patch(existing._id, { index, updatedAt: Date.now() });
      return null;
    }
    await ctx.db.insert("learningPlace", {
      clerkId: identity.subject,
      lessonId,
      index,
      updatedAt: Date.now(),
    });
    return null;
  },
});

/**
 * Everything the companion was holding for this lesson. Runs when someone
 * actually leaves the player or starts the lesson again - not on a refresh,
 * which the client tells apart.
 */
export const endCompanion = mutation({
  args: { lessonId: v.id("learningLessons") },
  returns: v.null(),
  handler: async (ctx, { lessonId }) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) return null;

    const sessions = await ctx.db
      .query("learningTutorSessions")
      .withIndex("by_clerk_status", (q) =>
        q.eq("clerkId", identity.subject).eq("status", "open"),
      )
      .collect();
    for (const s of sessions) {
      if (s.lessonId === lessonId) await ctx.db.delete(s._id);
    }

    const mine = await ctx.db
      .query("learningSlides")
      .withIndex("by_lesson_for_clerk", (q) =>
        q.eq("lessonId", lessonId).eq("forClerkId", identity.subject),
      )
      .collect();
    // walking away isn't a thumbs-down, so the generation row keeps its verdict
    // unset rather than being logged as rejected
    for (const s of mine) {
      if (s.keptAt === undefined) await ctx.db.delete(s._id);
    }
    return null;
  },
});

export const restartLesson = mutation({
  args: { lessonId: v.id("learningLessons") },
  returns: v.null(),
  handler: async (ctx, { lessonId }) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("not signed in");

    const place = await ctx.db
      .query("learningPlace")
      .withIndex("by_clerk_lesson", (q) =>
        q.eq("clerkId", identity.subject).eq("lessonId", lessonId),
      )
      .unique();
    if (place) await ctx.db.delete(place._id);

    // A lesson keeps its attempts - starting it again shouldn't re-award the
    // xp. A paper is the opposite: sitting it again means sitting it again, so
    // the old marks and the completion go, or it opens already handed in.
    const lesson = await ctx.db.get(lessonId);
    if (lesson?.kind === "test") {
      const attempts = await ctx.db
        .query("learningAttempts")
        .withIndex("by_clerk_lesson", (q) =>
          q.eq("clerkId", identity.subject).eq("lessonId", lessonId),
        )
        .collect();
      for (const a of attempts) await ctx.db.delete(a._id);

      const done = await ctx.db
        .query("learningProgress")
        .withIndex("by_clerk_lesson", (q) =>
          q.eq("clerkId", identity.subject).eq("lessonId", lessonId),
        )
        .unique();
      if (done) await ctx.db.delete(done._id);
    }

    return null;
  },
});
