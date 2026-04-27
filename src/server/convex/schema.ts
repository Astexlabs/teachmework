import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  users: defineTable({
    clerkId: v.string(),
    name: v.string(),
    email: v.string(),
    image: v.optional(v.string()),
  }).index("by_clerk", ["clerkId"]),

  courses: defineTable({
    title: v.string(),
    description: v.string(),
    thumbnail: v.optional(v.string()),
    instructorId: v.string(),
    instructorName: v.string(),
    published: v.boolean(),
  }),

  lessons: defineTable({
    courseId: v.id("courses"),
    title: v.string(),
    description: v.optional(v.string()),
    order: v.number(),
  }).index("by_course", ["courseId", "order"]),

  videos: defineTable({
    lessonId: v.id("lessons"),
    title: v.string(),
    url: v.string(),
    duration: v.optional(v.number()),
    order: v.number(),
  }).index("by_lesson", ["lessonId", "order"]),

  progress: defineTable({
    userId: v.string(),
    videoId: v.id("videos"),
    completedAt: v.number(),
  })
    .index("by_user", ["userId"])
    .index("by_user_video", ["userId", "videoId"]),

  comments: defineTable({
    userId: v.string(),
    userName: v.string(),
    userImage: v.optional(v.string()),
    lessonId: v.id("lessons"),
    content: v.string(),
    parentId: v.optional(v.id("comments")),
    createdAt: v.number(),
  })
    .index("by_lesson", ["lessonId", "createdAt"])
    .index("by_parent", ["parentId"]),
});
