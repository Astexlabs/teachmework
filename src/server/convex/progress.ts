import { query, mutation } from "./_generated/server";
import { v } from "convex/values";

export const markDone = mutation({
  args: { videoId: v.id("videos") },
  handler: async (ctx, { videoId }) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");
    const exists = await ctx.db
      .query("progress")
      .withIndex("by_user_video", (q) =>
        q.eq("userId", identity.subject).eq("videoId", videoId)
      )
      .unique();
    if (!exists) {
      await ctx.db.insert("progress", {
        userId: identity.subject,
        videoId,
        completedAt: Date.now(),
      });
    }
  },
});

export const forCourse = query({
  args: { videoIds: v.array(v.id("videos")) },
  handler: async (ctx, { videoIds }) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) return [];
    const all = await ctx.db
      .query("progress")
      .withIndex("by_user", (q) => q.eq("userId", identity.subject))
      .collect();
    const set = new Set(videoIds.map(String));
    return all.filter((p) => set.has(p.videoId.toString())).map((p) => p.videoId);
  },
});

export const mySummary = query({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) return null;

    const allProgress = await ctx.db
      .query("progress")
      .withIndex("by_user", (q) => q.eq("userId", identity.subject))
      .collect();

    if (allProgress.length === 0) return { courses: [], totalDone: 0 };

    const completedVideoIds = new Set(allProgress.map((p) => p.videoId));
    const allVideos = await ctx.db.query("videos").collect();
    const allLessons = await ctx.db.query("lessons").collect();
    const allCourses = await ctx.db.query("courses").collect();

    const lessonMap = new Map(allLessons.map((l) => [l._id, l]));
    const courseMap = new Map(allCourses.map((c) => [c._id, c]));

    const videosByCourse = new Map<string, { total: number; done: number }>();

    for (const vid of allVideos) {
      const lesson = lessonMap.get(vid.lessonId);
      if (!lesson) continue;
      const cid = lesson.courseId.toString();
      const entry = videosByCourse.get(cid) ?? { total: 0, done: 0 };
      entry.total++;
      if (completedVideoIds.has(vid._id)) entry.done++;
      videosByCourse.set(cid, entry);
    }

    const courses = [];
    for (const [cid, stats] of videosByCourse.entries()) {
      if (stats.done === 0) continue;
      const course = allCourses.find((c) => c._id.toString() === cid);
      if (!course) continue;
      courses.push({
        courseId: course._id,
        title: course.title,
        thumbnail: course.thumbnail,
        instructorName: course.instructorName,
        done: stats.done,
        total: stats.total,
        pct: Math.round((stats.done / stats.total) * 100),
      });
    }

    courses.sort((a, b) => b.done - a.done);

    return { courses, totalDone: allProgress.length };
  },
});
