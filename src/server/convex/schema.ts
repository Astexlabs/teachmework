import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  users: defineTable({
    clerkId: v.string(),
    name: v.string(),
    email: v.string(),
    image: v.optional(v.string()),
  }).index("by_clerk", ["clerkId"]),

  learnerProfiles: defineTable({
    identityKey: v.string(),
    clerkId: v.string(),
    displayName: v.string(),
    stage: v.union(
      v.literal("k6"),
      v.literal("secondary"),
      v.literal("college"),
      v.literal("skills"),
    ),
    targetExams: v.array(v.string()),
    subjects: v.array(v.string()),
    goals: v.array(v.string()),
    weakTopics: v.array(
      v.object({
        subject: v.string(),
        topic: v.string(),
      }),
    ),
    pushPermission: v.union(
      v.literal("default"),
      v.literal("granted"),
      v.literal("denied"),
    ),
    pushEnabled: v.boolean(),
    liveClassReminders: v.boolean(),
    streakReminders: v.boolean(),
    tournamentReminders: v.boolean(),
    onboardingComplete: v.boolean(),
    updatedAt: v.number(),
  })
    .index("by_identity_key", ["identityKey"])
    .index("by_clerk_id", ["clerkId"]),

  pushSubscriptions: defineTable({
    identityKey: v.string(),
    endpoint: v.string(),
    p256dh: v.string(),
    auth: v.string(),
    userAgent: v.optional(v.string()),
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_identity_key", ["identityKey"])
    .index("by_endpoint", ["endpoint"]),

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
