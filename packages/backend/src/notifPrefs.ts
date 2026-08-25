import { v } from "convex/values";

import { internalQuery, mutation, query } from "./_generated/server";

const WEEKDAYS = [1, 2, 3, 4, 5];

export const defaults = {
  reminders: false,
  days: WEEKDAYS,
  minuteOfDay: 19 * 60,
  tzOffset: 0,
  lessonReady: true,
};

export const mine = query({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    // the defaults, not null - the screen waits on undefined to mean loading,
    // and a null while the token is still landing left it waiting forever
    const row = identity
      ? await ctx.db
          .query("notifPrefs")
          .withIndex("by_clerk", (q) => q.eq("clerkId", identity.subject))
          .unique()
      : null;

    return {
      reminders: row?.reminders ?? defaults.reminders,
      days: row?.days ?? defaults.days,
      minuteOfDay: row?.minuteOfDay ?? defaults.minuteOfDay,
      tzOffset: row?.tzOffset ?? defaults.tzOffset,
      lessonReady: row?.lessonReady ?? defaults.lessonReady,
    };
  },
});

export const allows = internalQuery({
  args: { clerkId: v.string() },
  returns: v.object({ lessonReady: v.boolean() }),
  handler: async (ctx, { clerkId }) => {
    const row = await ctx.db
      .query("notifPrefs")
      .withIndex("by_clerk", (q) => q.eq("clerkId", clerkId))
      .unique();

    return { lessonReady: row?.lessonReady ?? defaults.lessonReady };
  },
});

export const save = mutation({
  args: {
    reminders: v.boolean(),
    days: v.array(v.number()),
    minuteOfDay: v.number(),
    tzOffset: v.number(),
    lessonReady: v.boolean(),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");

    const days = [...new Set(args.days)].filter((d) => d >= 0 && d <= 6).sort();
    const minuteOfDay = Math.min(Math.max(Math.round(args.minuteOfDay), 0), 1439);
    const patch = {
      reminders: args.reminders && days.length > 0,
      days,
      minuteOfDay,
      tzOffset: args.tzOffset,
      lessonReady: args.lessonReady,
      updatedAt: Date.now(),
    };

    const existing = await ctx.db
      .query("notifPrefs")
      .withIndex("by_clerk", (q) => q.eq("clerkId", identity.subject))
      .unique();

    if (existing) {
      await ctx.db.patch(existing._id, patch);
      return existing._id;
    }

    return await ctx.db.insert("notifPrefs", {
      clerkId: identity.subject,
      ...patch,
    });
  },
});
