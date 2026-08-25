import { mutation } from "./_generated/server";
import { v } from "convex/values";

export const create = mutation({
  args: {
    lessonId: v.id("lessons"),
    title: v.string(),
    url: v.string(),
    duration: v.optional(v.number()),
    order: v.number(),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");
    return ctx.db.insert("videos", args);
  },
});
