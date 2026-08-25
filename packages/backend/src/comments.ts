import { query, mutation } from "./_generated/server";
import { v } from "convex/values";

export const list = query({
  args: { lessonId: v.id("lessons") },
  handler: async (ctx, { lessonId }) => {
    return ctx.db
      .query("comments")
      .withIndex("by_lesson", (q) => q.eq("lessonId", lessonId))
      .order("desc")
      .collect();
  },
});

export const post = mutation({
  args: {
    lessonId: v.id("lessons"),
    content: v.string(),
    parentId: v.optional(v.id("comments")),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");
    return ctx.db.insert("comments", {
      userId: identity.subject,
      userName: identity.name ?? "Anonymous",
      userImage: identity.pictureUrl,
      lessonId: args.lessonId,
      content: args.content,
      parentId: args.parentId,
      createdAt: Date.now(),
    });
  },
});

export const remove = mutation({
  args: { id: v.id("comments") },
  handler: async (ctx, { id }) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");
    const comment = await ctx.db.get(id);
    if (!comment) return;
    if (comment.userId !== identity.subject) throw new Error("Unauthorized");
    await ctx.db.delete(id);
  },
});
