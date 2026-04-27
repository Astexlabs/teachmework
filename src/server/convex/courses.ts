import { query, mutation } from "./_generated/server";
import { v } from "convex/values";

export const list = query({
  args: {},
  handler: async (ctx) => {
    return ctx.db
      .query("courses")
      .filter((q) => q.eq(q.field("published"), true))
      .collect();
  },
});

export const get = query({
  args: { id: v.id("courses") },
  handler: async (ctx, { id }) => ctx.db.get(id),
});

export const create = mutation({
  args: {
    title: v.string(),
    description: v.string(),
    thumbnail: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");
    return ctx.db.insert("courses", {
      ...args,
      instructorId: identity.subject,
      instructorName: identity.name ?? "Instructor",
      published: true,
    });
  },
});

export const lessons = query({
  args: { courseId: v.id("courses") },
  handler: async (ctx, { courseId }) => {
    return ctx.db
      .query("lessons")
      .withIndex("by_course", (q) => q.eq("courseId", courseId))
      .collect();
  },
});
