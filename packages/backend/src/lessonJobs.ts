import { v } from "convex/values";

import { MAX_GENS_PER_DAY } from "@teachmework/core/lessons/limits";
import { internal } from "./_generated/api";
import { internalMutation, internalQuery, mutation, query } from "./_generated/server";

const MAX_REQUEST = 400;

// Anything older than this was almost certainly abandoned - a deploy mid-run,
// a crash - and should stop presenting itself as still working.
const STALE_AFTER = 5 * 60 * 1000;

const job = v.object({
  _id: v.id("learningGenJobs"),
  request: v.string(),
  status: v.union(v.literal("working"), v.literal("done"), v.literal("failed")),
  notify: v.boolean(),
  lessonId: v.union(v.id("learningLessons"), v.null()),
  courseSlug: v.union(v.string(), v.null()),
  problem: v.union(v.string(), v.null()),
  startedAt: v.number(),
});

/**
 * The one the composer watches. Only ever the newest, and only while it still
 * matters - once they've seen how it went there's nothing to show.
 */
export const mine = query({
  args: {},
  returns: v.union(job, v.null()),
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) return null;

    const latest = await ctx.db
      .query("learningGenJobs")
      .withIndex("by_clerk_started", (q) => q.eq("clerkId", identity.subject))
      .order("desc")
      .first();

    if (!latest || latest.seen) return null;

    const stalled =
      latest.status === "working" && Date.now() - latest.startedAt > STALE_AFTER;

    return {
      _id: latest._id,
      request: latest.request,
      status: stalled ? ("failed" as const) : latest.status,
      notify: latest.notify,
      lessonId: latest.lessonId ?? null,
      courseSlug: latest.courseSlug ?? null,
      problem: stalled
        ? "that one took too long - try asking again"
        : (latest.problem ?? null),
      startedAt: latest.startedAt,
    };
  },
});

export const start = mutation({
  args: {
    request: v.string(),
    model: v.optional(v.string()),
    notify: v.boolean(),
    mode: v.optional(v.union(v.literal("lesson"), v.literal("test"))),
    // the long context lives behind an id - request stays the short line
    chatId: v.optional(v.id("learningChats")),
    sourceLessonId: v.optional(v.id("learningLessons")),
  },
  returns: v.id("learningGenJobs"),
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("not signed in");

    const request = args.request.trim().slice(0, MAX_REQUEST);
    if (!request) throw new Error("say what you'd like to learn");

    const since = Date.now() - 24 * 60 * 60 * 1000;
    const today = await ctx.db
      .query("learningGenJobs")
      .withIndex("by_clerk_started", (q) =>
        q.eq("clerkId", identity.subject).gt("startedAt", since),
      )
      .collect();
    if (today.length >= MAX_GENS_PER_DAY) {
      throw new Error("that's your lot for today - come back tomorrow");
    }

    // one at a time: a second build would race the first for the same course
    const running = today.find((j) => j.status === "working");
    if (running && Date.now() - running.startedAt < STALE_AFTER) return running._id;

    const jobId = await ctx.db.insert("learningGenJobs", {
      clerkId: identity.subject,
      request,
      model: args.model,
      status: "working",
      notify: args.notify,
      mode: args.mode,
      chatId: args.chatId,
      sourceLessonId: args.sourceLessonId,
      startedAt: Date.now(),
    });

    // the work outlives the request that asked for it, which is the point
    await ctx.scheduler.runAfter(0, internal.lessonGen.runJob, { jobId });
    return jobId;
  },
});

/** They've been shown how it went, so stop showing it. */
export const dismiss = mutation({
  args: { jobId: v.id("learningGenJobs") },
  returns: v.null(),
  handler: async (ctx, { jobId }) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("not signed in");

    const row = await ctx.db.get(jobId);
    if (!row || row.clerkId !== identity.subject) return null;
    await ctx.db.patch(jobId, { seen: true });
    return null;
  },
});

/** Lets someone opt in after they've already set it going. */
export const setNotify = mutation({
  args: { jobId: v.id("learningGenJobs"), notify: v.boolean() },
  returns: v.null(),
  handler: async (ctx, { jobId, notify }) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("not signed in");

    const row = await ctx.db.get(jobId);
    if (!row || row.clerkId !== identity.subject) return null;
    await ctx.db.patch(jobId, { notify });
    return null;
  },
});

export const read = internalQuery({
  args: { jobId: v.id("learningGenJobs") },
  returns: v.union(
    v.object({
      clerkId: v.string(),
      request: v.string(),
      model: v.union(v.string(), v.null()),
      notify: v.boolean(),
      mode: v.union(v.literal("lesson"), v.literal("test")),
      chatId: v.union(v.id("learningChats"), v.null()),
      sourceLessonId: v.union(v.id("learningLessons"), v.null()),
    }),
    v.null(),
  ),
  handler: async (ctx, { jobId }) => {
    const row = await ctx.db.get(jobId);
    if (!row) return null;
    return {
      clerkId: row.clerkId,
      request: row.request,
      model: row.model ?? null,
      notify: row.notify,
      mode: row.mode ?? "lesson",
      chatId: row.chatId ?? null,
      sourceLessonId: row.sourceLessonId ?? null,
    };
  },
});

export const finish = internalMutation({
  args: {
    jobId: v.id("learningGenJobs"),
    lessonId: v.optional(v.id("learningLessons")),
    courseSlug: v.optional(v.string()),
    problem: v.optional(v.string()),
  },
  returns: v.null(),
  handler: async (ctx, { jobId, lessonId, courseSlug, problem }) => {
    await ctx.db.patch(jobId, {
      status: lessonId ? "done" : "failed",
      lessonId,
      courseSlug,
      problem,
      finishedAt: Date.now(),
    });
    return null;
  },
});
