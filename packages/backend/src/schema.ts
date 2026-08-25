import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

import {
  figure,
  grader,
  slideBody,
  slideResponse,
  widgetConfig,
} from "@teachmework/core/lessons/schema";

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

  // One row per "build me a lesson". The work runs on the server and reports
  // back here, so a refresh mid-build rejoins it instead of losing it.
  learningGenJobs: defineTable({
    clerkId: v.string(),
    request: v.string(),
    model: v.optional(v.string()),
    status: v.union(
      v.literal("working"),
      v.literal("done"),
      v.literal("failed"),
    ),
    // they asked to be told when it lands, so they can close the tab
    notify: v.boolean(),
    // what to build. `request` stays the short line we show back to them, so
    // anything longer - a transcript, a lesson to test on - is referenced by id
    // and stitched into the prompt by the action instead
    mode: v.optional(v.union(v.literal("lesson"), v.literal("test"))),
    chatId: v.optional(v.id("learningChats")),
    sourceLessonId: v.optional(v.id("learningLessons")),
    lessonId: v.optional(v.id("learningLessons")),
    courseSlug: v.optional(v.string()),
    // already in plain words - never a raw error
    problem: v.optional(v.string()),
    // set once the learner has been shown the outcome, so it stops surfacing
    seen: v.optional(v.boolean()),
    startedAt: v.number(),
    finishedAt: v.optional(v.number()),
  }).index("by_clerk_started", ["clerkId", "startedAt"]),

  // A standalone conversation, unlike the companion's sessions which are tied
  // to a slide and thrown away when the learner leaves the lesson. These are
  // kept - they are the thing the side sheet lists.
  learningChats: defineTable({
    clerkId: v.string(),
    // the opening line, trimmed - it names the chat in the recents list
    title: v.string(),
    // the model's view, tool calls and all, so it isn't renderable
    messages: v.string(),
    transcript: v.optional(
      v.array(
        v.object({
          from: v.union(v.literal("them"), v.literal("you")),
          text: v.string(),
        }),
      ),
    ),
    suggestions: v.optional(v.array(v.string())),
    // set while it is waiting on an answer. `grader` is the answer key, so it
    // gets stripped on the way out exactly like publicSlide() does for slides.
    pending: v.optional(
      v.object({
        toolCallId: v.string(),
        prompt: v.string(),
        widget: widgetConfig,
        figure: v.optional(figure),
        grader: v.optional(grader),
      }),
    ),
    // set once this conversation has been turned into a lesson
    lessonId: v.optional(v.id("learningLessons")),
    startedAt: v.number(),
    updatedAt: v.number(),
  }).index("by_clerk_updated", ["clerkId", "updatedAt"]),

  pushSubscriptions: defineTable({
    identityKey: v.string(),
    // optional only because rows written before this field existed don't have
    // it - forClerk falls back to scanning for those
    clerkId: v.optional(v.string()),
    endpoint: v.string(),
    p256dh: v.string(),
    auth: v.string(),
    userAgent: v.optional(v.string()),
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_identity_key", ["identityKey"])
    .index("by_clerk", ["clerkId"])
    .index("by_endpoint", ["endpoint"]),

  notifPrefs: defineTable({
    clerkId: v.string(),
    reminders: v.boolean(),
    // 0 sun - 6 sat, in the learner's own week
    days: v.array(v.number()),
    minuteOfDay: v.number(),
    // minutes to add to utc to land on their clock, as the browser reports it
    tzOffset: v.number(),
    lessonReady: v.boolean(),
    lastSentAt: v.optional(v.number()),
    updatedAt: v.number(),
  })
    .index("by_clerk", ["clerkId"])
    .index("by_reminders", ["reminders"]),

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
    // the side-quest path exists only to give generated courses a parent; it
    // never shows up in the catalog
    hidden: v.optional(v.boolean()),
  }).index("by_order", ["order"]),

  // forClerkId marks a course as one learner's own generated side quests. The
  // catalog queries drop these, so they never leak between learners.
  learningCourses: defineTable({
    pathId: v.id("learningPaths"),
    title: v.string(),
    slug: v.string(),
    description: v.optional(v.string()),
    isNew: v.optional(v.boolean()),
    order: v.number(),
    forClerkId: v.optional(v.string()),
  })
    .index("by_path", ["pathId", "order"])
    .index("by_slug", ["slug"])
    .index("by_for_clerk", ["forClerkId"]),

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
    // "test" is a practice paper: no companion, no per-question verdict, and
    // the answers only after it is handed in
    kind: v.union(
      v.literal("lesson"),
      v.literal("quiz"),
      v.literal("review"),
      v.literal("test"),
    ),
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

  // Where someone got to in a lesson they haven't finished, so closing it and
  // coming back doesn't drop them at the start again.
  learningPlace: defineTable({
    clerkId: v.string(),
    lessonId: v.id("learningLessons"),
    index: v.number(),
    updatedAt: v.number(),
  }).index("by_clerk_lesson", ["clerkId", "lessonId"]),

  // One step of a lesson. `body` is what the client renders; `grader` holds the
  // answer key and is stripped by publicSlide() before any query returns it.
  // `source`/`forClerkId` scope agent-generated slides to one learner - the
  // curated read path filters on source so nobody else ever sees them.
  // `order` is fractional on generated slides so they splice in between curated
  // ones without renumbering anything.
  learningSlides: defineTable({
    lessonId: v.id("learningLessons"),
    order: v.number(),
    body: slideBody,
    grader: v.optional(grader),
    source: v.union(v.literal("curated"), v.literal("generated")),
    forClerkId: v.optional(v.string()),
    variantOf: v.optional(v.id("learningSlides")),
    // unset means the learner hasn't kept it, so it dies with the session
    keptAt: v.optional(v.number()),
    genId: v.optional(v.id("learningGenerations")),
  })
    .index("by_lesson", ["lessonId", "order"])
    .index("by_lesson_source", ["lessonId", "source", "order"])
    .index("by_lesson_for_clerk", ["lessonId", "forClerkId", "order"]),

  // One companion conversation, parked between turns. `messages` is opaque json
  // because it's the ai sdk's message shape, not ours - keeping it a string
  // means their format can move without a convex migration.
  learningTutorSessions: defineTable({
    clerkId: v.string(),
    lessonId: v.id("learningLessons"),
    slideId: v.id("learningSlides"),
    status: v.union(
      v.literal("open"),
      v.literal("resolved"),
      v.literal("abandoned"),
    ),
    messages: v.string(),
    // What the learner sees, kept apart from `messages` so closing the sheet or
    // reloading the page doesn't lose the conversation. `messages` is the
    // model's view (tool calls and all) and isn't renderable.
    transcript: v.optional(
      v.array(
        v.object({
          from: v.union(v.literal("them"), v.literal("you")),
          text: v.string(),
        }),
      ),
    ),
    // tappable replies the companion thinks fit what it just said
    suggestions: v.optional(v.array(v.string())),
    // set while the agent is waiting on an answer from the learner. `grader`
    // is the answer key for the question it asked, so it gets stripped on the
    // way out exactly like publicSlide() does for slides.
    pending: v.optional(
      v.object({
        toolCallId: v.string(),
        prompt: v.string(),
        widget: widgetConfig,
        figure: v.optional(figure),
        grader: v.optional(grader),
      }),
    ),
    startedAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_clerk_slide", ["clerkId", "slideId"])
    .index("by_clerk_status", ["clerkId", "status"]),

  // Every generation attempt, kept whether or not it worked. This is the
  // training record - `verdict` is what the learner did with it and
  // `solvedAfter` is whether it actually helped, which is the label that counts.
  learningGenerations: defineTable({
    kind: v.union(v.literal("lesson"), v.literal("adapt"), v.literal("test")),
    clerkId: v.string(),
    request: v.string(),
    lessonId: v.optional(v.id("learningLessons")),
    slideId: v.optional(v.id("learningSlides")),
    model: v.string(),
    promptVersion: v.string(),
    raw: v.string(),
    attempts: v.number(),
    errors: v.array(v.string()),
    ms: v.number(),
    tokensIn: v.optional(v.number()),
    tokensOut: v.optional(v.number()),
    outcome: v.union(
      v.literal("accepted"),
      v.literal("invalid"),
      v.literal("refused"),
      v.literal("error"),
    ),
    slideIds: v.array(v.id("learningSlides")),
    verdict: v.optional(v.union(v.literal("kept"), v.literal("discarded"))),
    verdictAt: v.optional(v.number()),
    solvedAfter: v.optional(v.boolean()),
    at: v.number(),
  })
    .index("by_clerk_at", ["clerkId", "at"])
    .index("by_kind_at", ["kind", "at"])
    .index("by_slide_at", ["slideId", "at"]),

  learningAttempts: defineTable({
    clerkId: v.string(),
    lessonId: v.id("learningLessons"),
    slideId: v.id("learningSlides"),
    correct: v.boolean(),
    xpAwarded: v.number(),
    at: v.number(),
    // optional: rows written before we kept answers around have none
    response: v.optional(slideResponse),
  })
    .index("by_clerk", ["clerkId"])
    .index("by_clerk_lesson", ["clerkId", "lessonId"])
    .index("by_clerk_slide", ["clerkId", "slideId"]),
});
