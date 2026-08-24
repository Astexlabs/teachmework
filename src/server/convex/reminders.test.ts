/// <reference types="vite/client" />
// @vitest-environment edge-runtime
import { convexTest } from "convex-test";
import { describe, expect, it } from "vitest";

import { internal } from "./_generated/api";
import { clockAt, isDue } from "./reminders";
import schema from "./schema";

const modules = import.meta.glob("./**/*.ts");

// a wednesday, 18:00 utc
const WED_18 = Date.parse("2026-07-29T18:00:00.000Z");
const HOUR = 3_600_000;

const pref = (over: Partial<Parameters<typeof isDue>[0]> = {}) => ({
  reminders: true,
  days: [3],
  minuteOfDay: 18 * 60,
  tzOffset: 0,
  lastSentAt: undefined,
  ...over,
});

describe("clockAt", () => {
  it("reads the learner's clock, not utc", () => {
    // lagos, an hour ahead
    expect(clockAt(WED_18, 60)).toMatchObject({ day: 3, minuteOfDay: 19 * 60 });
    // los angeles, still tuesday evening
    expect(clockAt(WED_18, -7 * 60)).toMatchObject({ day: 3, minuteOfDay: 11 * 60 });
    expect(clockAt(Date.parse("2026-07-29T02:00:00.000Z"), -7 * 60).day).toBe(2);
  });
});

describe("isDue", () => {
  it("fires inside the window and nowhere else", () => {
    expect(isDue(pref(), WED_18)).toBe(true);
    expect(isDue(pref(), WED_18 + 20 * 60_000)).toBe(true);
    expect(isDue(pref(), WED_18 + 31 * 60_000)).toBe(false);
    expect(isDue(pref(), WED_18 - 60_000)).toBe(false);
  });

  it("skips days they didn't pick", () => {
    expect(isDue(pref({ days: [1, 2] }), WED_18)).toBe(false);
    expect(isDue(pref({ days: [] }), WED_18)).toBe(false);
  });

  it("stays quiet when reminders are off", () => {
    expect(isDue(pref({ reminders: false }), WED_18)).toBe(false);
  });

  it("only goes once per local day", () => {
    expect(isDue(pref({ lastSentAt: WED_18 - 60_000 }), WED_18)).toBe(false);
    expect(isDue(pref({ lastSentAt: WED_18 - 24 * HOUR }), WED_18)).toBe(true);
  });

  it("uses their local midnight for that, not utc's", () => {
    // 23:30 local yesterday is a different day to 00:15 local today
    const tz = -7 * 60;
    const local0015 = Date.parse("2026-07-29T07:15:00.000Z");
    const yesterday2330 = local0015 - 45 * 60_000;
    expect(
      isDue(
        pref({ days: [0, 1, 2, 3, 4, 5, 6], minuteOfDay: 15, tzOffset: tz, lastSentAt: yesterday2330 }),
        local0015,
      ),
    ).toBe(true);
  });
});

describe("sweep", () => {
  const seedPref = async (t: ReturnType<typeof convexTest>, over = {}) =>
    t.run(async (ctx) =>
      ctx.db.insert("notifPrefs", {
        clerkId: "user_1",
        reminders: true,
        days: [3],
        minuteOfDay: 18 * 60,
        tzOffset: 0,
        lessonReady: true,
        updatedAt: 0,
        ...over,
      }),
    );

  it("stamps whoever was due", async () => {
    const t = convexTest(schema, modules);
    const id = await seedPref(t);
    await t.mutation(internal.reminders.sweep, { now: WED_18 });

    const row = await t.run(async (ctx) => ctx.db.get(id));
    expect(row?.lastSentAt).toBe(WED_18);
  });

  it("leaves people with reminders off alone", async () => {
    const t = convexTest(schema, modules);
    const id = await seedPref(t, { reminders: false });
    await t.mutation(internal.reminders.sweep, { now: WED_18 });

    const row = await t.run(async (ctx) => ctx.db.get(id));
    expect(row?.lastSentAt).toBeUndefined();
  });

  it("doesn't nag someone who already studied today", async () => {
    const t = convexTest(schema, modules);
    const id = await seedPref(t);
    await t.run(async (ctx) => {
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
        title: "Arithmetic",
        slug: "arithmetic",
        order: 0,
      });
      const levelId = await ctx.db.insert("learningLevels", { courseId, title: "One", order: 0 });
      const lessonId = await ctx.db.insert("learningLessons", {
        courseId,
        levelId,
        title: "Half",
        kind: "lesson",
        order: 0,
      });
      await ctx.db.insert("learningProgress", {
        clerkId: "user_1",
        lessonId,
        completedAt: WED_18 - 2 * HOUR,
      });
    });

    await t.mutation(internal.reminders.sweep, { now: WED_18 });

    // still stamped, so the sweep stops reconsidering them until tomorrow
    const row = await t.run(async (ctx) => ctx.db.get(id));
    expect(row?.lastSentAt).toBe(WED_18);
    const sends = await t.run(async (ctx) => ctx.db.system.query("_scheduled_functions").collect());
    expect(sends).toHaveLength(0);
  });

  it("schedules the push for someone who hasn't", async () => {
    const t = convexTest(schema, modules);
    await seedPref(t);
    await t.mutation(internal.reminders.sweep, { now: WED_18 });

    const sends = await t.run(async (ctx) => ctx.db.system.query("_scheduled_functions").collect());
    expect(sends).toHaveLength(1);
    expect(sends[0].args[0]).toMatchObject({ clerkId: "user_1", href: "/learn" });
  });
});
