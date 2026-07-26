/// <reference types="vite/client" />
// @vitest-environment edge-runtime
import { convexTest } from "convex-test";
import { describe, expect, it } from "vitest";

import { api } from "./_generated/api";
import { Id } from "./_generated/dataModel";
import schema from "./schema";

const modules = import.meta.glob("./**/*.ts");

const halfCells = [
  { id: "top", x: 0, y: 0, w: 1, h: 0.5 },
  { id: "bl", x: 0, y: 0.5, w: 0.5, h: 0.5 },
  { id: "br", x: 0.5, y: 0.5, w: 0.5, h: 0.5 },
];

async function seedLesson(t: ReturnType<typeof convexTest>) {
  return t.run(async (ctx) => {
    const pathId = await ctx.db.insert("learningPaths", {
      title: "Maths",
      description: "d",
      category: "Mathematics",
      level: "Beginner",
      tint: "#b9bde0",
      icon: "math",
      order: 0,
    });
    const courseId = await ctx.db.insert("learningCourses", {
      pathId,
      title: "Arithmetic Thinking",
      slug: "arithmetic-thinking",
      order: 0,
    });
    const levelId = await ctx.db.insert("learningLevels", {
      courseId,
      title: "Visualize Fractions",
      order: 0,
    });
    const lessonId = await ctx.db.insert("learningLessons", {
      courseId,
      levelId,
      title: "Finding Half",
      kind: "lesson",
      order: 0,
    });

    const proseId = await ctx.db.insert("learningSlides", {
      lessonId,
      order: 0,
      body: { kind: "prose", heading: "Finding Half", text: "hello" },
      source: "curated",
    });
    const quizId = await ctx.db.insert("learningSlides", {
      lessonId,
      order: 1,
      body: {
        kind: "interactive",
        prompt: "Color 1/2 of the shape.",
        widget: { kind: "partition", cells: halfCells },
      },
      grader: {
        answer: { kind: "partition", targetArea: 0.5, tolerance: 0.001 },
        xp: 15,
        explanation: "the top band is half",
      },
      source: "curated",
    });

    return { courseId, lessonId, proseId, quizId };
  });
}

const asAda = (t: ReturnType<typeof convexTest>) =>
  t.withIdentity({ subject: "clerk_ada" });

describe("learning.lesson", () => {
  it("never hands the answer key to the client", async () => {
    const t = convexTest(schema, modules);
    const { lessonId } = await seedLesson(t);

    const data = await asAda(t).query(api.learning.lesson, {
      courseIdOrSlug: "arithmetic-thinking",
      lessonId,
    });

    expect(data).not.toBeNull();
    const serialized = JSON.stringify(data);
    expect(serialized).not.toContain("targetArea");
    expect(serialized).not.toContain("the top band is half");
    for (const slide of data!.slides) {
      expect(slide).not.toHaveProperty("grader");
    }
  });

  it("resolves the course by id as well as slug", async () => {
    const t = convexTest(schema, modules);
    const { courseId, lessonId } = await seedLesson(t);

    const data = await t.query(api.learning.lesson, {
      courseIdOrSlug: courseId,
      lessonId,
    });
    expect(data?.lesson.title).toBe("Finding Half");
  });

  it("returns null when the lesson belongs to another course", async () => {
    const t = convexTest(schema, modules);
    const { lessonId } = await seedLesson(t);

    const otherCourse = await t.run(async (ctx) => {
      const pathId = await ctx.db.insert("learningPaths", {
        title: "Physics",
        description: "d",
        category: "Physics",
        level: "Beginner",
        tint: "#fff",
        icon: "physics",
        order: 1,
      });
      return ctx.db.insert("learningCourses", {
        pathId,
        title: "Motion",
        slug: "motion",
        order: 0,
      });
    });

    const data = await t.query(api.learning.lesson, {
      courseIdOrSlug: otherCourse,
      lessonId,
    });
    expect(data).toBeNull();
  });

  it("hides generated side-quest slides from the curated deck", async () => {
    const t = convexTest(schema, modules);
    const { lessonId } = await seedLesson(t);

    await t.run((ctx) =>
      ctx.db.insert("learningSlides", {
        lessonId,
        order: 2,
        body: { kind: "prose", text: "a simpler explanation just for ada" },
        source: "generated",
        forClerkId: "clerk_ada",
      }),
    );

    const data = await asAda(t).query(api.learning.lesson, {
      courseIdOrSlug: "arithmetic-thinking",
      lessonId,
    });
    expect(data?.slides).toHaveLength(2);
  });
});

describe("learning.submitSlide", () => {
  it("rejects a signed-out submission", async () => {
    const t = convexTest(schema, modules);
    const { quizId } = await seedLesson(t);

    await expect(
      t.mutation(api.learning.submitSlide, {
        slideId: quizId,
        response: { kind: "partition", selected: ["top"] },
      }),
    ).rejects.toThrow(/not signed in/);
  });

  it("grades against the stored key and pays out once", async () => {
    const t = convexTest(schema, modules);
    const { quizId } = await seedLesson(t);
    const ada = asAda(t);

    const first = await ada.mutation(api.learning.submitSlide, {
      slideId: quizId,
      response: { kind: "partition", selected: ["top"] },
    });
    expect(first).toMatchObject({ correct: true, xp: 15 });

    const again = await ada.mutation(api.learning.submitSlide, {
      slideId: quizId,
      response: { kind: "partition", selected: ["bl", "br"] },
    });
    expect(again).toMatchObject({ correct: true, xp: 0 });
  });

  it("pays nothing for a correct answer after a miss", async () => {
    const t = convexTest(schema, modules);
    const { quizId } = await seedLesson(t);
    const ada = asAda(t);

    const miss = await ada.mutation(api.learning.submitSlide, {
      slideId: quizId,
      response: { kind: "partition", selected: ["bl"] },
    });
    expect(miss).toMatchObject({ correct: false, xp: 0 });

    const hit = await ada.mutation(api.learning.submitSlide, {
      slideId: quizId,
      response: { kind: "partition", selected: ["top"] },
    });
    expect(hit).toMatchObject({ correct: true, xp: 0 });
  });

  it("refuses a response aimed at the wrong widget", async () => {
    const t = convexTest(schema, modules);
    const { quizId } = await seedLesson(t);

    const out = await asAda(t).mutation(api.learning.submitSlide, {
      slideId: quizId,
      response: { kind: "numeric", value: 0.5 },
    });
    expect(out.correct).toBe(false);
  });

  it("refuses a slide with nothing to grade", async () => {
    const t = convexTest(schema, modules);
    const { proseId } = await seedLesson(t);

    await expect(
      asAda(t).mutation(api.learning.submitSlide, {
        slideId: proseId,
        response: { kind: "choice", selected: ["a"] },
      }),
    ).rejects.toThrow(/nothing to grade/);
  });
});

describe("learning.completeLesson", () => {
  it("refuses while a question is unanswered", async () => {
    const t = convexTest(schema, modules);
    const { lessonId } = await seedLesson(t);

    await expect(
      asAda(t).mutation(api.learning.completeLesson, { lessonId }),
    ).rejects.toThrow(/answer every question/);
  });

  it("refuses when the question was only ever answered wrong", async () => {
    const t = convexTest(schema, modules);
    const { lessonId, quizId } = await seedLesson(t);
    const ada = asAda(t);

    await ada.mutation(api.learning.submitSlide, {
      slideId: quizId,
      response: { kind: "partition", selected: ["bl"] },
    });

    await expect(
      ada.mutation(api.learning.completeLesson, { lessonId }),
    ).rejects.toThrow(/answer every question/);
  });

  it("completes once every question is right, and stays idempotent", async () => {
    const t = convexTest(schema, modules);
    const { lessonId, quizId } = await seedLesson(t);
    const ada = asAda(t);

    await ada.mutation(api.learning.submitSlide, {
      slideId: quizId,
      response: { kind: "partition", selected: ["top"] },
    });

    const first = await ada.mutation(api.learning.completeLesson, { lessonId });
    const second = await ada.mutation(api.learning.completeLesson, { lessonId });
    expect(first).toBe(second);

    const rows = await t.run((ctx) =>
      ctx.db.query("learningProgress").collect(),
    );
    expect(rows).toHaveLength(1);
  });

  it("lets a lesson with no questions complete freely", async () => {
    const t = convexTest(schema, modules);
    const { lessonId, quizId } = await seedLesson(t);
    await t.run((ctx) => ctx.db.delete(quizId as Id<"learningSlides">));

    await expect(
      asAda(t).mutation(api.learning.completeLesson, { lessonId }),
    ).resolves.toBeDefined();
  });
});

describe("learning.stats", () => {
  it("counts slide xp on top of lesson xp", async () => {
    const t = convexTest(schema, modules);
    const { lessonId, quizId } = await seedLesson(t);
    const ada = asAda(t);

    await ada.mutation(api.learning.submitSlide, {
      slideId: quizId,
      response: { kind: "partition", selected: ["top"] },
    });
    await ada.mutation(api.learning.completeLesson, { lessonId });

    const stats = await ada.query(api.learning.stats, { now: Date.now() });
    expect(stats).toMatchObject({ xp: 25, streak: 1 });
  });
});

describe("generated slides", () => {
  const setup = async (t: ReturnType<typeof convexTest>) =>
    t.run(async (ctx) => {
      const pathId = await ctx.db.insert("learningPaths", {
        title: "P",
        description: "",
        category: "c",
        level: "Beginner",
        tint: "#fff",
        icon: "i",
        order: 0,
      });
      const courseId = await ctx.db.insert("learningCourses", {
        pathId,
        title: "C",
        slug: "powers",
        order: 0,
      });
      const levelId = await ctx.db.insert("learningLevels", { courseId, title: "L", order: 0 });
      const lessonId = await ctx.db.insert("learningLessons", {
        courseId,
        levelId,
        title: "Lesson",
        kind: "lesson",
        order: 0,
      });
      const curated = await ctx.db.insert("learningSlides", {
        lessonId,
        order: 0,
        body: {
          kind: "interactive",
          prompt: "original wording",
          widget: {
            kind: "choice",
            multi: false,
            options: [
              { id: "a", label: "6" },
              { id: "b", label: "8" },
            ],
          },
        },
        grader: { answer: { kind: "choice", correct: ["b"] }, xp: 5, explanation: "two cubed" },
        source: "curated",
      });
      return { lessonId, curated };
    });

  const generated = (
    lessonId: Id<"learningLessons">,
    over: Record<string, unknown>,
  ) => ({
    lessonId,
    order: 0,
    body: {
      kind: "prose" as const,
      text: "gentler wording",
    },
    source: "generated" as const,
    forClerkId: "clerk_ada",
    ...over,
  });

  it("leaves unkept slides out of the lesson", async () => {
    const t = convexTest(schema, modules);
    const { lessonId } = await setup(t);
    await t.run(async (ctx) => {
      await ctx.db.insert("learningSlides", generated(lessonId, { order: -0.25 }));
    });

    const data = await asAda(t).query(api.learning.lesson, {
      courseIdOrSlug: "powers",
      lessonId,
    });
    expect(data!.slides).toHaveLength(1);
  });

  it("swaps a kept variant in for the slide it replaces", async () => {
    const t = convexTest(schema, modules);
    const { lessonId, curated } = await setup(t);
    await t.run(async (ctx) => {
      await ctx.db.insert(
        "learningSlides",
        generated(lessonId, { variantOf: curated, keptAt: Date.now() }),
      );
    });

    const data = await asAda(t).query(api.learning.lesson, {
      courseIdOrSlug: "powers",
      lessonId,
    });
    expect(data!.slides).toHaveLength(1);
    expect(data!.slides[0].body).toMatchObject({ text: "gentler wording" });
  });

  it("shows the original to everyone else", async () => {
    const t = convexTest(schema, modules);
    const { lessonId, curated } = await setup(t);
    await t.run(async (ctx) => {
      await ctx.db.insert(
        "learningSlides",
        generated(lessonId, { variantOf: curated, keptAt: Date.now() }),
      );
    });

    const data = await t
      .withIdentity({ subject: "clerk_bob" })
      .query(api.learning.lesson, { courseIdOrSlug: "powers", lessonId });
    expect(data!.slides[0].body).toMatchObject({ prompt: "original wording" });
  });

  it("never lets a generated slide's grader out", async () => {
    const t = convexTest(schema, modules);
    const { lessonId, curated } = await setup(t);
    await t.run(async (ctx) => {
      await ctx.db.insert(
        "learningSlides",
        generated(lessonId, {
          variantOf: curated,
          keptAt: Date.now(),
          body: {
            kind: "interactive",
            prompt: "gentler wording",
            widget: {
              kind: "choice",
              multi: false,
              options: [
                { id: "a", label: "6" },
                { id: "b", label: "8" },
              ],
            },
          },
          grader: { answer: { kind: "choice", correct: ["b"] }, xp: 5, explanation: "leaked?" },
        }),
      );
    });

    const data = await asAda(t).query(api.learning.lesson, {
      courseIdOrSlug: "powers",
      lessonId,
    });
    const serialized = JSON.stringify(data);
    expect(serialized).not.toContain("leaked?");
    for (const slide of data!.slides) expect(slide).not.toHaveProperty("grader");
  });

  it("counts the original as answered when a variant is kept later", async () => {
    const t = convexTest(schema, modules);
    const { lessonId, curated } = await setup(t);

    await asAda(t).mutation(api.learning.submitSlide, {
      slideId: curated,
      response: { kind: "choice", selected: ["b"] },
    });

    await t.run(async (ctx) => {
      await ctx.db.insert(
        "learningSlides",
        generated(lessonId, {
          variantOf: curated,
          keptAt: Date.now(),
          body: {
            kind: "interactive",
            prompt: "gentler wording",
            widget: {
              kind: "choice",
              multi: false,
              options: [
                { id: "a", label: "6" },
                { id: "b", label: "8" },
              ],
            },
          },
          grader: { answer: { kind: "choice", correct: ["b"] }, xp: 5 },
        }),
      );
    });

    // keeping a clearer version shouldn't re-lock a lesson they'd finished
    await expect(
      asAda(t).mutation(api.learning.completeLesson, { lessonId }),
    ).resolves.toBeDefined();
  });

  it("keeps side quests out of the catalog", async () => {
    const t = convexTest(schema, modules);
    await t.run(async (ctx) => {
      const pathId = await ctx.db.insert("learningPaths", {
        title: "Side quests",
        description: "",
        category: "Yours",
        level: "Beginner",
        tint: "#fff",
        icon: "i",
        order: 999,
        hidden: true,
      });
      await ctx.db.insert("learningCourses", {
        pathId,
        title: "Made for you",
        slug: "side-quests-clerk_ada",
        order: 0,
        forClerkId: "clerk_ada",
      });
    });

    const catalog = await asAda(t).query(api.learning.paths, {});
    expect(catalog).toHaveLength(0);
  });
});

describe("keep and discard", () => {
  it("records the verdict and drops the slide on discard", async () => {
    const t = convexTest(schema, modules);
    const ids = await t.run(async (ctx) => {
      const pathId = await ctx.db.insert("learningPaths", {
        title: "P",
        description: "",
        category: "c",
        level: "Beginner",
        tint: "#fff",
        icon: "i",
        order: 0,
      });
      const courseId = await ctx.db.insert("learningCourses", {
        pathId,
        title: "C",
        slug: "powers",
        order: 0,
      });
      const levelId = await ctx.db.insert("learningLevels", { courseId, title: "L", order: 0 });
      const lessonId = await ctx.db.insert("learningLessons", {
        courseId,
        levelId,
        title: "Lesson",
        kind: "lesson",
        order: 0,
      });
      const genId = await ctx.db.insert("learningGenerations", {
        kind: "adapt",
        clerkId: "clerk_ada",
        request: "help",
        model: "m",
        promptVersion: "p",
        raw: "{}",
        attempts: 1,
        errors: [],
        ms: 1,
        outcome: "accepted",
        slideIds: [],
        at: Date.now(),
      });
      const slideId = await ctx.db.insert("learningSlides", {
        lessonId,
        order: 0,
        body: { kind: "prose", text: "gentler" },
        source: "generated",
        forClerkId: "clerk_ada",
        genId,
      });
      return { slideId, genId };
    });

    await asAda(t).mutation(api.learning.discardGenerated, { slideIds: [ids.slideId] });

    await t.run(async (ctx) => {
      expect(await ctx.db.get(ids.slideId)).toBeNull();
      // the thumbs-down is the training signal, so the log row survives
      expect((await ctx.db.get(ids.genId))?.verdict).toBe("discarded");
    });
  });

  it("won't let one learner touch another's slides", async () => {
    const t = convexTest(schema, modules);
    const slideId = await t.run(async (ctx) => {
      const pathId = await ctx.db.insert("learningPaths", {
        title: "P",
        description: "",
        category: "c",
        level: "Beginner",
        tint: "#fff",
        icon: "i",
        order: 0,
      });
      const courseId = await ctx.db.insert("learningCourses", {
        pathId,
        title: "C",
        slug: "powers",
        order: 0,
      });
      const levelId = await ctx.db.insert("learningLevels", { courseId, title: "L", order: 0 });
      const lessonId = await ctx.db.insert("learningLessons", {
        courseId,
        levelId,
        title: "Lesson",
        kind: "lesson",
        order: 0,
      });
      return ctx.db.insert("learningSlides", {
        lessonId,
        order: 0,
        body: { kind: "prose", text: "bob's" },
        source: "generated",
        forClerkId: "clerk_bob",
      });
    });

    await asAda(t).mutation(api.learning.discardGenerated, { slideIds: [slideId] });
    await t.run(async (ctx) => {
      expect(await ctx.db.get(slideId)).not.toBeNull();
    });
  });
});

describe("place and leaving", () => {
  const seedLesson = async (t: ReturnType<typeof convexTest>) =>
    t.run(async (ctx) => {
      const pathId = await ctx.db.insert("learningPaths", {
        title: "P",
        description: "",
        category: "c",
        level: "Beginner",
        tint: "#fff",
        icon: "i",
        order: 0,
      });
      const courseId = await ctx.db.insert("learningCourses", {
        pathId,
        title: "C",
        slug: "powers",
        order: 0,
      });
      const levelId = await ctx.db.insert("learningLevels", { courseId, title: "L", order: 0 });
      const lessonId = await ctx.db.insert("learningLessons", {
        courseId,
        levelId,
        title: "Lesson",
        kind: "lesson",
        order: 0,
      });
      for (const order of [0, 1, 2]) {
        await ctx.db.insert("learningSlides", {
          lessonId,
          order,
          body: { kind: "prose", text: `slide ${order}` },
          source: "curated",
        });
      }
      return lessonId;
    });

  it("remembers where they got to and hands it back", async () => {
    const t = convexTest(schema, modules);
    const lessonId = await seedLesson(t);

    await asAda(t).mutation(api.learning.markPlace, { lessonId, index: 2 });

    const data = await asAda(t).query(api.learning.lesson, {
      courseIdOrSlug: "powers",
      lessonId,
    });
    expect(data!.resumeIndex).toBe(2);
  });

  it("keeps one place per learner rather than piling up rows", async () => {
    const t = convexTest(schema, modules);
    const lessonId = await seedLesson(t);

    await asAda(t).mutation(api.learning.markPlace, { lessonId, index: 1 });
    await asAda(t).mutation(api.learning.markPlace, { lessonId, index: 2 });

    await t.run(async (ctx) => {
      expect(await ctx.db.query("learningPlace").collect()).toHaveLength(1);
    });
  });

  it("doesn't leak one learner's place to another", async () => {
    const t = convexTest(schema, modules);
    const lessonId = await seedLesson(t);
    await asAda(t).mutation(api.learning.markPlace, { lessonId, index: 2 });

    const bob = await t
      .withIdentity({ subject: "clerk_bob" })
      .query(api.learning.lesson, { courseIdOrSlug: "powers", lessonId });
    expect(bob!.resumeIndex).toBeNull();
  });

  it("clears the conversation and unkept slides on the way out", async () => {
    const t = convexTest(schema, modules);
    const lessonId = await seedLesson(t);

    const kept = await t.run(async (ctx) => {
      const slideId = await ctx.db
        .query("learningSlides")
        .withIndex("by_lesson", (q) => q.eq("lessonId", lessonId))
        .first()
        .then((s) => s!._id);

      await ctx.db.insert("learningTutorSessions", {
        clerkId: "clerk_ada",
        lessonId,
        slideId,
        status: "open",
        messages: "[]",
        transcript: [{ from: "them", text: "hello" }],
        startedAt: Date.now(),
        updatedAt: Date.now(),
      });
      await ctx.db.insert("learningSlides", {
        lessonId,
        order: 0.5,
        body: { kind: "prose", text: "ephemeral" },
        source: "generated",
        forClerkId: "clerk_ada",
      });
      return ctx.db.insert("learningSlides", {
        lessonId,
        order: 0.6,
        body: { kind: "prose", text: "kept" },
        source: "generated",
        forClerkId: "clerk_ada",
        keptAt: Date.now(),
      });
    });

    await asAda(t).mutation(api.learning.endCompanion, { lessonId });

    await t.run(async (ctx) => {
      expect(await ctx.db.query("learningTutorSessions").collect()).toHaveLength(0);
      const left = await ctx.db
        .query("learningSlides")
        .withIndex("by_lesson_for_clerk", (q) =>
          q.eq("lessonId", lessonId).eq("forClerkId", "clerk_ada"),
        )
        .collect();
      // what they chose to keep survives; what they never decided on doesn't
      expect(left.map((s) => s._id)).toEqual([kept]);
    });
  });

  it("starting over forgets the place but not the xp already earned", async () => {
    const t = convexTest(schema, modules);
    const lessonId = await seedLesson(t);
    await asAda(t).mutation(api.learning.markPlace, { lessonId, index: 2 });

    await t.run(async (ctx) => {
      await ctx.db.insert("learningAttempts", {
        clerkId: "clerk_ada",
        lessonId,
        slideId: (await ctx.db.query("learningSlides").first())!._id,
        correct: true,
        xpAwarded: 5,
        at: Date.now(),
      });
    });

    await asAda(t).mutation(api.learning.restartLesson, { lessonId });

    const data = await asAda(t).query(api.learning.lesson, {
      courseIdOrSlug: "powers",
      lessonId,
    });
    expect(data!.resumeIndex).toBeNull();

    await t.run(async (ctx) => {
      // re-runnable lessons shouldn't be an xp faucet
      expect(await ctx.db.query("learningAttempts").collect()).toHaveLength(1);
    });
  });
});
