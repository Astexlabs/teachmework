import { v } from "convex/values";

import { figure, grader, slideBody, widgetConfig } from "@teachmework/core/lessons/schema";
import { internalMutation, internalQuery, MutationCtx } from "./_generated/server";
import { Doc, Id } from "./_generated/dataModel";

const DAY_MS = 24 * 60 * 60 * 1000;

const genSlide = v.object({ body: slideBody, grader: v.optional(grader) });

const outcome = v.union(
  v.literal("accepted"),
  v.literal("invalid"),
  v.literal("refused"),
  v.literal("error"),
);

export const usageToday = internalQuery({
  args: { clerkId: v.string(), now: v.number() },
  returns: v.number(),
  handler: async (ctx, { clerkId, now }) => {
    const recent = await ctx.db
      .query("learningGenerations")
      .withIndex("by_clerk_at", (q) => q.eq("clerkId", clerkId).gte("at", now - DAY_MS))
      .collect();
    return recent.length;
  },
});

// Everything a learner generates hangs off one hidden path and one course per
// learner, so the catalog never has to know about any of it.
async function sideQuestHome(
  ctx: MutationCtx,
  clerkId: string,
  kind: "lesson" | "test" = "lesson",
) {
  let path = await ctx.db
    .query("learningPaths")
    .withIndex("by_order")
    .order("desc")
    .filter((q) => q.eq(q.field("hidden"), true))
    .first();

  if (!path) {
    const id = await ctx.db.insert("learningPaths", {
      title: "Side quests",
      description: "Lessons made on request",
      category: "Yours",
      level: "Beginner",
      tint: "#a3e635",
      icon: "sparkles",
      order: 999,
      hidden: true,
    });
    path = (await ctx.db.get(id))!;
  }

  // one course per learner per kind - lessons and tests are different lists,
  // so by_for_clerk alone isn't enough to tell them apart
  const slug = kind === "test" ? `tests-${clerkId}` : `sq-${clerkId}`;
  let course = await ctx.db
    .query("learningCourses")
    .withIndex("by_slug", (q) => q.eq("slug", slug))
    .first();

  if (!course) {
    const id = await ctx.db.insert("learningCourses", {
      pathId: path._id,
      title: kind === "test" ? "Practice tests" : "Made for you",
      slug,
      description:
        kind === "test" ? "Papers you asked for" : "Lessons you asked for",
      order: kind === "test" ? 1 : 0,
      forClerkId: clerkId,
    });
    course = (await ctx.db.get(id))!;
  }

  let level = await ctx.db
    .query("learningLevels")
    .withIndex("by_course", (q) => q.eq("courseId", course!._id))
    .first();

  if (!level) {
    const id = await ctx.db.insert("learningLevels", {
      courseId: course._id,
      title: kind === "test" ? "Your papers" : "Your lessons",
      order: 0,
    });
    level = (await ctx.db.get(id))!;
  }

  return { course, level };
}

/**
 * One transaction for the whole attempt: the log row always lands, the lesson
 * only when the model actually produced something usable.
 */
export const recordLesson = internalMutation({
  args: {
    clerkId: v.string(),
    request: v.string(),
    model: v.string(),
    promptVersion: v.string(),
    raw: v.string(),
    attempts: v.number(),
    errors: v.array(v.string()),
    ms: v.number(),
    tokensIn: v.optional(v.number()),
    tokensOut: v.optional(v.number()),
    outcome,
    kind: v.optional(v.union(v.literal("lesson"), v.literal("test"))),
    lesson: v.optional(v.object({ title: v.string(), slides: v.array(genSlide) })),
  },
  returns: v.object({
    genId: v.id("learningGenerations"),
    lessonId: v.union(v.id("learningLessons"), v.null()),
    courseSlug: v.union(v.string(), v.null()),
  }),
  handler: async (ctx, args) => {
    const { lesson, kind: asked, ...log } = args;
    const kind = asked ?? "lesson";
    const genId = await ctx.db.insert("learningGenerations", {
      ...log,
      kind,
      slideIds: [],
      at: Date.now(),
    });

    if (!lesson || args.outcome !== "accepted") {
      return { genId, lessonId: null, courseSlug: null };
    }

    const { course, level } = await sideQuestHome(ctx, args.clerkId, kind);
    const siblings = await ctx.db
      .query("learningLessons")
      .withIndex("by_course", (q) => q.eq("courseId", course._id))
      .collect();

    const lessonId = await ctx.db.insert("learningLessons", {
      courseId: course._id,
      levelId: level._id,
      title: lesson.title,
      kind,
      order: siblings.length,
    });

    // a whole generated lesson is kept from the start - there's no curated
    // version underneath it to fall back to
    const now = Date.now();
    const slideIds = [];
    for (const [i, slide] of lesson.slides.entries()) {
      slideIds.push(
        await ctx.db.insert("learningSlides", {
          lessonId,
          order: i,
          body: slide.body,
          grader: slide.grader,
          source: "generated",
          forClerkId: args.clerkId,
          keptAt: now,
          genId,
        }),
      );
    }

    await ctx.db.patch(genId, { slideIds, lessonId });
    return { genId, lessonId, courseSlug: course.slug };
  },
});

export const tutorContext = internalQuery({
  args: { clerkId: v.string(), slideId: v.id("learningSlides") },
  handler: async (ctx, { clerkId, slideId }) => {
    const slide = await ctx.db.get(slideId);
    if (!slide) return null;

    const lesson = await ctx.db.get(slide.lessonId);
    if (!lesson) return null;

    const session = await ctx.db
      .query("learningTutorSessions")
      .withIndex("by_clerk_slide", (q) => q.eq("clerkId", clerkId).eq("slideId", slideId))
      .filter((q) => q.eq(q.field("status"), "open"))
      .first();

    const attempts = await ctx.db
      .query("learningAttempts")
      .withIndex("by_clerk_slide", (q) => q.eq("clerkId", clerkId).eq("slideId", slideId))
      .collect();

    // grader rides along on purpose: the agent needs the answer key to teach
    // toward it, and this never leaves the server
    return { slide, lesson, session, misses: attempts.filter((a) => !a.correct).length };
  },
});

export const saveTutor = internalMutation({
  args: {
    sessionId: v.optional(v.id("learningTutorSessions")),
    clerkId: v.string(),
    lessonId: v.id("learningLessons"),
    slideId: v.id("learningSlides"),
    messages: v.string(),
    transcript: v.optional(
      v.array(
        v.object({
          from: v.union(v.literal("them"), v.literal("you")),
          text: v.string(),
        }),
      ),
    ),
    suggestions: v.optional(v.array(v.string())),
    pending: v.optional(
      v.object({
        toolCallId: v.string(),
        prompt: v.string(),
        widget: widgetConfig,
        figure: v.optional(figure),
        grader: v.optional(grader),
      }),
    ),
    status: v.union(v.literal("open"), v.literal("resolved"), v.literal("abandoned")),
  },
  returns: v.id("learningTutorSessions"),
  handler: async (ctx, { sessionId, ...rest }) => {
    const now = Date.now();
    if (sessionId) {
      // pending has to be cleared explicitly, not left over from last turn
      await ctx.db.patch(sessionId, { ...rest, pending: rest.pending, updatedAt: now });
      return sessionId;
    }
    return ctx.db.insert("learningTutorSessions", { ...rest, startedAt: now, updatedAt: now });
  },
});

/** Generated slides start ephemeral - they vanish on reload unless kept. */
export const insertGenerated = internalMutation({
  args: {
    clerkId: v.string(),
    lessonId: v.id("learningLessons"),
    slides: v.array(genSlide),
    variantOf: v.optional(v.id("learningSlides")),
    baseOrder: v.number(),
  },
  returns: v.array(v.id("learningSlides")),
  handler: async (ctx, { clerkId, lessonId, slides, variantOf, baseOrder }) => {
    const ids: Id<"learningSlides">[] = [];
    for (const [i, slide] of slides.entries()) {
      // a variant sits exactly where the slide it replaces sits; lead-ins land
      // just before it, spaced so several keep their order
      const order = variantOf
        ? baseOrder
        : baseOrder - 0.5 + (i + 1) / (slides.length + 1) / 2;
      ids.push(
        await ctx.db.insert("learningSlides", {
          lessonId,
          order,
          body: slide.body,
          grader: slide.grader,
          source: "generated",
          forClerkId: clerkId,
          variantOf,
        }),
      );
    }
    return ids;
  },
});

export const recordAdapt = internalMutation({
  args: {
    clerkId: v.string(),
    request: v.string(),
    lessonId: v.id("learningLessons"),
    slideId: v.id("learningSlides"),
    model: v.string(),
    promptVersion: v.string(),
    raw: v.string(),
    attempts: v.number(),
    errors: v.array(v.string()),
    ms: v.number(),
    tokensIn: v.optional(v.number()),
    tokensOut: v.optional(v.number()),
    outcome,
    slideIds: v.array(v.id("learningSlides")),
  },
  returns: v.id("learningGenerations"),
  handler: async (ctx, args) => {
    const genId = await ctx.db.insert("learningGenerations", {
      ...args,
      kind: "adapt",
      at: Date.now(),
    });
    for (const id of args.slideIds) await ctx.db.patch(id, { genId });
    return genId;
  },
});

export const slideOrder = internalQuery({
  args: { slideId: v.id("learningSlides") },
  returns: v.union(v.number(), v.null()),
  handler: async (ctx, { slideId }) => {
    const slide: Doc<"learningSlides"> | null = await ctx.db.get(slideId);
    return slide?.order ?? null;
  },
});

/** A finished lesson flattened into prompt text, to set a paper on. */
export const lessonSource = internalQuery({
  args: { lessonId: v.id("learningLessons") },
  returns: v.union(v.null(), v.object({ title: v.string(), body: v.string() })),
  handler: async (ctx, { lessonId }) => {
    const lesson = await ctx.db.get(lessonId);
    if (!lesson) return null;

    const slides = await ctx.db
      .query("learningSlides")
      .withIndex("by_lesson", (q) => q.eq("lessonId", lessonId))
      .collect();
    slides.sort((a, b) => a.order - b.order);

    // prompts and prose only - a grader is the answer to the old question, and
    // a paper written from the answers just reprints them
    const body = slides
      .map((s) =>
        s.body.kind === "prose"
          ? s.body.text
          : s.body.kind === "interactive"
            ? s.body.prompt
            : "",
      )
      .filter(Boolean)
      .join("\n");

    return { title: lesson.title, body };
  },
});
