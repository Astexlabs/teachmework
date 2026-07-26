import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

import { grader, slideBody } from "../../lib/lessons/schema";

export default defineSchema({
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

  // Gamified learning catalog (home dashboard + courses page): a learning
  // path is a broad, multi-course curriculum (e.g. "Math Foundations"), made
  // of ordered courses (e.g. "Fractions"), each made of ordered bite-sized
  // lessons. Named with a "learning" prefix to avoid colliding with the
  // older courses/lessons/videos tables above, which back the existing
  // video-lesson pages.
  learningPaths: defineTable({
    title: v.string(),
    description: v.string(),
    category: v.string(),
    level: v.union(
      v.literal("Beginner"),
      v.literal("Intermediate"),
      v.literal("Advanced"),
    ),
    tint: v.string(),
    icon: v.string(),
    order: v.number(),
  }).index("by_order", ["order"]),

  learningCourses: defineTable({
    pathId: v.id("learningPaths"),
    title: v.string(),
    slug: v.string(),
    description: v.optional(v.string()),
    isNew: v.optional(v.boolean()),
    order: v.number(),
  })
    .index("by_path", ["pathId", "order"])
    .index("by_slug", ["slug"]),

  // A milestone within a course (e.g. "Level 1: Visualize Fractions") - groups
  // an ordered run of lessons for the level-path UI on the course page.
  learningLevels: defineTable({
    courseId: v.id("learningCourses"),
    title: v.string(),
    order: v.number(),
  }).index("by_course", ["courseId", "order"]),

  learningLessons: defineTable({
    courseId: v.id("learningCourses"),
    levelId: v.id("learningLevels"),
    title: v.string(),
    kind: v.union(v.literal("lesson"), v.literal("quiz"), v.literal("review")),
    order: v.number(),
  })
    .index("by_course", ["courseId", "order"])
    .index("by_level", ["levelId", "order"]),

  learningProgress: defineTable({
    clerkId: v.string(),
    lessonId: v.id("learningLessons"),
    completedAt: v.number(),
  })
    .index("by_clerk", ["clerkId"])
    .index("by_clerk_lesson", ["clerkId", "lessonId"]),

  // One step of a lesson. `body` is what the client renders; `grader` holds the
  // answer key and is stripped by publicSlide() before any query returns it.
  // `source`/`forClerkId` are the seam for agent-generated side-quest slides -
  // the lesson query only ever reads "curated".
  learningSlides: defineTable({
    lessonId: v.id("learningLessons"),
    order: v.number(),
    body: slideBody,
    grader: v.optional(grader),
    source: v.union(v.literal("curated"), v.literal("generated")),
    forClerkId: v.optional(v.string()),
  })
    .index("by_lesson", ["lessonId", "order"])
    .index("by_lesson_source", ["lessonId", "source", "order"]),

  learningAttempts: defineTable({
    clerkId: v.string(),
    lessonId: v.id("learningLessons"),
    slideId: v.id("learningSlides"),
    correct: v.boolean(),
    xpAwarded: v.number(),
    at: v.number(),
  })
    .index("by_clerk", ["clerkId"])
    .index("by_clerk_lesson", ["clerkId", "lessonId"])
    .index("by_clerk_slide", ["clerkId", "slideId"]),
});
