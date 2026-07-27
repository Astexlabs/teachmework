/// <reference types="vite/client" />
// @vitest-environment edge-runtime
import { convexTest } from "convex-test";
import { describe, expect, it } from "vitest";

import type { Grader, SlideBody } from "../../lib/lessons/schema";
import { internal } from "./_generated/api";
import { Id } from "./_generated/dataModel";
import schema from "./schema";

const modules = import.meta.glob("./**/*.ts");

const prose: SlideBody = { kind: "prose", text: "A power is repeated multiplication." };

const quiz: SlideBody = {
  kind: "interactive",
  prompt: "What is $2^3$?",
  widget: {
    kind: "choice",
    multi: false,
    options: [
      { id: "a", label: "6" },
      { id: "b", label: "8" },
    ],
  },
};

const quizGrader: Grader = { answer: { kind: "choice", correct: ["b"] }, xp: 5 };

const logFields = {
  model: "test/model",
  promptVersion: "test",
  raw: "{}",
  attempts: 1,
  errors: [],
  ms: 10,
};

const lesson = {
  title: "Powers",
  slides: [{ body: prose }, { body: quiz, grader: quizGrader }],
};

describe("recordLesson", () => {
  it("builds the lesson and files it under the learner's own course", async () => {
    const t = convexTest(schema, modules);

    const out = await t.mutation(internal.lessonGenWrite.recordLesson, {
      clerkId: "clerk_ada",
      request: "teach me powers",
      ...logFields,
      outcome: "accepted",
      lesson,
    });

    expect(out.lessonId).not.toBeNull();
    expect(out.courseSlug).toBe("side-quests-clerk_ada");

    await t.run(async (ctx) => {
      const slides = await ctx.db
        .query("learningSlides")
        .withIndex("by_lesson", (q) => q.eq("lessonId", out.lessonId!))
        .collect();

      expect(slides).toHaveLength(2);
      for (const s of slides) {
        expect(s.source).toBe("generated");
        expect(s.forClerkId).toBe("clerk_ada");
        // a whole generated lesson has nothing underneath it, so it's kept
        expect(s.keptAt).toBeTypeOf("number");
        expect(s.genId).toBe(out.genId);
      }

      const gen = await ctx.db.get(out.genId);
      expect(gen?.slideIds).toHaveLength(2);
      expect(gen?.kind).toBe("lesson");
    });
  });

  it("keeps the course out of the catalog", async () => {
    const t = convexTest(schema, modules);
    await t.mutation(internal.lessonGenWrite.recordLesson, {
      clerkId: "clerk_ada",
      request: "powers",
      ...logFields,
      outcome: "accepted",
      lesson,
    });

    await t.run(async (ctx) => {
      const path = await ctx.db.query("learningPaths").first();
      expect(path?.hidden).toBe(true);
      const course = await ctx.db.query("learningCourses").first();
      expect(course?.forClerkId).toBe("clerk_ada");
    });
  });

  it("logs a failed attempt without building anything", async () => {
    const t = convexTest(schema, modules);

    const out = await t.mutation(internal.lessonGenWrite.recordLesson, {
      clerkId: "clerk_ada",
      request: "teach me powers",
      ...logFields,
      errors: ["slide 2: answer names options that don't exist: zzz"],
      attempts: 2,
      outcome: "invalid",
    });

    expect(out.lessonId).toBeNull();

    await t.run(async (ctx) => {
      expect(await ctx.db.query("learningLessons").collect()).toHaveLength(0);
      const gen = await ctx.db.get(out.genId);
      expect(gen?.outcome).toBe("invalid");
      // the failure is the training signal, so it has to survive
      expect(gen?.errors[0]).toMatch(/don't exist/);
    });
  });

  it("reuses one course per learner and keeps learners apart", async () => {
    const t = convexTest(schema, modules);
    const make = (clerkId: string) =>
      t.mutation(internal.lessonGenWrite.recordLesson, {
        clerkId,
        request: "x",
        ...logFields,
        outcome: "accepted",
        lesson,
      });

    await make("clerk_ada");
    await make("clerk_ada");
    await make("clerk_bob");

    await t.run(async (ctx) => {
      const courses = await ctx.db.query("learningCourses").collect();
      expect(courses).toHaveLength(2);
      const ada = courses.find((c) => c.forClerkId === "clerk_ada")!;
      const lessons = await ctx.db
        .query("learningLessons")
        .withIndex("by_course", (q) => q.eq("courseId", ada._id))
        .collect();
      expect(lessons.map((l) => l.order)).toEqual([0, 1]);
    });
  });
});

describe("usageToday", () => {
  it("counts only the last day", async () => {
    const t = convexTest(schema, modules);
    const now = Date.now();

    await t.run(async (ctx) => {
      for (const at of [now - 1000, now - 60_000, now - 40 * 60 * 60 * 1000]) {
        await ctx.db.insert("learningGenerations", {
          kind: "lesson",
          clerkId: "clerk_ada",
          request: "x",
          ...logFields,
          outcome: "accepted",
          slideIds: [],
          at,
        });
      }
    });

    const used = await t.query(internal.lessonGenWrite.usageToday, {
      clerkId: "clerk_ada",
      now,
    });
    expect(used).toBe(2);
  });
});

describe("insertGenerated", () => {
  const seed = async (t: ReturnType<typeof convexTest>) =>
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
        slug: "c",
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
      const slideId = await ctx.db.insert("learningSlides", {
        lessonId,
        order: 3,
        body: quiz,
        grader: quizGrader,
        source: "curated",
      });
      return { lessonId, slideId };
    });

  it("puts a variant exactly where the slide it replaces sits", async () => {
    const t = convexTest(schema, modules);
    const { lessonId, slideId } = await seed(t);

    const ids = await t.mutation(internal.lessonGenWrite.insertGenerated, {
      clerkId: "clerk_ada",
      lessonId,
      slides: [{ body: quiz, grader: quizGrader }],
      variantOf: slideId,
      baseOrder: 3,
    });

    await t.run(async (ctx) => {
      const made = await ctx.db.get(ids[0]);
      expect(made?.order).toBe(3);
      expect(made?.variantOf).toBe(slideId);
      // ephemeral until the learner says otherwise
      expect(made?.keptAt).toBeUndefined();
    });
  });

  it("slots lead-in slides in before the stuck one, in order", async () => {
    const t = convexTest(schema, modules);
    const { lessonId } = await seed(t);

    const ids = await t.mutation(internal.lessonGenWrite.insertGenerated, {
      clerkId: "clerk_ada",
      lessonId,
      slides: [{ body: prose }, { body: prose }, { body: prose }],
      baseOrder: 3,
    });

    await t.run(async (ctx) => {
      const orders = [];
      for (const id of ids) orders.push((await ctx.db.get(id))!.order);

      expect(orders).toEqual([...orders].sort((a, b) => a - b));
      for (const o of orders) {
        expect(o).toBeGreaterThan(2.5);
        expect(o).toBeLessThan(3);
      }
    });
  });
});

describe("saveTutor", () => {
  const seedSlide = async (t: ReturnType<typeof convexTest>) =>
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
        slug: "c",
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
      const slideId = await ctx.db.insert("learningSlides", {
        lessonId,
        order: 0,
        body: quiz,
        grader: quizGrader,
        source: "curated",
      });
      return { lessonId, slideId };
    });

  it("parks a question and then clears it on the next turn", async () => {
    const t = convexTest(schema, modules);
    const { lessonId, slideId } = await seedSlide(t);

    const sessionId = await t.mutation(internal.lessonGenWrite.saveTutor, {
      clerkId: "clerk_ada",
      lessonId,
      slideId,
      messages: "[]",
      pending: {
        toolCallId: "c1",
        prompt: "What is $2 \\times 2$?",
        widget: quiz.kind === "interactive" ? quiz.widget : { kind: "numeric" },
        grader: quizGrader,
      },
      status: "open",
    });

    await t.run(async (ctx) => {
      expect((await ctx.db.get(sessionId))?.pending?.toolCallId).toBe("c1");
    });

    await t.mutation(internal.lessonGenWrite.saveTutor, {
      sessionId,
      clerkId: "clerk_ada",
      lessonId,
      slideId,
      messages: "[]",
      status: "open",
    });

    await t.run(async (ctx) => {
      // a stale pending would leave the learner answering last turn's question
      expect((await ctx.db.get(sessionId))?.pending).toBeUndefined();
    });
  });

  it("finds an open session for the slide and ignores other learners'", async () => {
    const t = convexTest(schema, modules);
    const { lessonId, slideId } = await seedSlide(t);

    await t.mutation(internal.lessonGenWrite.saveTutor, {
      clerkId: "clerk_bob",
      lessonId,
      slideId,
      messages: '["bob"]',
      status: "open",
    });

    const mine = await t.query(internal.lessonGenWrite.tutorContext, {
      clerkId: "clerk_ada",
      slideId,
    });
    expect(mine?.session).toBeNull();

    const bobs = await t.query(internal.lessonGenWrite.tutorContext, {
      clerkId: "clerk_bob",
      slideId,
    });
    expect(bobs?.session?.messages).toBe('["bob"]');
  });
});

describe("tutorContext", () => {
  it("counts how many times they've missed this slide", async () => {
    const t = convexTest(schema, modules);
    let slideId = "" as Id<"learningSlides">;

    await t.run(async (ctx) => {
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
        slug: "c",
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
      slideId = await ctx.db.insert("learningSlides", {
        lessonId,
        order: 0,
        body: quiz,
        grader: quizGrader,
        source: "curated",
      });
      for (const correct of [false, false, true]) {
        await ctx.db.insert("learningAttempts", {
          clerkId: "clerk_ada",
          lessonId,
          slideId,
          correct,
          xpAwarded: 0,
          at: Date.now(),
        });
      }
    });

    const context = await t.query(internal.lessonGenWrite.tutorContext, {
      clerkId: "clerk_ada",
      slideId,
    });

    expect(context?.misses).toBe(2);
    // the agent teaches toward the answer, so it needs the key
    expect(context?.slide.grader).toBeDefined();
  });
});
