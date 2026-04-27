import { query, mutation } from "./_generated/server";
import { v } from "convex/values";

export const get = query({
  args: { id: v.id("lessons") },
  handler: async (ctx, { id }) => ctx.db.get(id),
});

export const videos = query({
  args: { lessonId: v.id("lessons") },
  handler: async (ctx, { lessonId }) => {
    return ctx.db
      .query("videos")
      .withIndex("by_lesson", (q) => q.eq("lessonId", lessonId))
      .collect();
  },
});

export const create = mutation({
  args: {
    courseId: v.id("courses"),
    title: v.string(),
    description: v.optional(v.string()),
    order: v.number(),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");
    return ctx.db.insert("lessons", args);
  },
});
