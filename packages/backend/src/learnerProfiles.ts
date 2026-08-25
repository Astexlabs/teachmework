import { v } from "convex/values";

import { buildLearnerRecommendations } from "@teachmework/core/learner/recommendations";
import { api } from "./_generated/api";
import { mutation, query } from "./_generated/server";

const stageValidator = v.union(
  v.literal("k6"),
  v.literal("secondary"),
  v.literal("college"),
  v.literal("skills"),
);

const weakTopicValidator = v.object({
  subject: v.string(),
  topic: v.string(),
});

const pushPermissionValidator = v.union(
  v.literal("default"),
  v.literal("granted"),
  v.literal("denied"),
);

type DashboardSummary = {
  totalDone: number;
} | null;

type DashboardResult = {
  profile: {
    _id: string;
    _creationTime: number;
    identityKey: string;
    clerkId: string;
    displayName: string;
    stage: "k6" | "secondary" | "college" | "skills";
    targetExams: string[];
    subjects: string[];
    goals: string[];
    weakTopics: { subject: string; topic: string }[];
    pushPermission: "default" | "granted" | "denied";
    pushEnabled: boolean;
    liveClassReminders: boolean;
    streakReminders: boolean;
    tournamentReminders: boolean;
    onboardingComplete: boolean;
    updatedAt: number;
  } | null;
  recommendations: ReturnType<typeof buildLearnerRecommendations>;
};

export const me = query({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) return null;

    return await ctx.db
      .query("learnerProfiles")
      .withIndex("by_identity_key", (q) =>
        q.eq("identityKey", identity.tokenIdentifier),
      )
      .unique();
  },
});

export const dashboard = query({
  args: {},
  handler: async (ctx): Promise<DashboardResult> => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) {
      return {
        profile: null,
        recommendations: buildLearnerRecommendations({
          profile: null,
          totalDone: 0,
        }),
      };
    }

    const profile = await ctx.db
      .query("learnerProfiles")
      .withIndex("by_identity_key", (q) =>
        q.eq("identityKey", identity.tokenIdentifier),
      )
      .unique();

    const summary: DashboardSummary = await ctx.runQuery(api.progress.mySummary, {});

    return {
      profile,
      recommendations: buildLearnerRecommendations({
        profile: profile
          ? {
              displayName: profile.displayName,
              stage: profile.stage,
              targetExams: profile.targetExams,
              subjects: profile.subjects,
              weakTopics: profile.weakTopics,
            }
          : null,
        totalDone: summary?.totalDone ?? 0,
      }),
    };
  },
});

export const save = mutation({
  args: {
    stage: stageValidator,
    targetExams: v.array(v.string()),
    subjects: v.array(v.string()),
    goals: v.array(v.string()),
    weakTopics: v.array(weakTopicValidator),
    pushPermission: pushPermissionValidator,
    pushEnabled: v.boolean(),
    liveClassReminders: v.boolean(),
    streakReminders: v.boolean(),
    tournamentReminders: v.boolean(),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");

    const existing = await ctx.db
      .query("learnerProfiles")
      .withIndex("by_identity_key", (q) =>
        q.eq("identityKey", identity.tokenIdentifier),
      )
      .unique();

    const patch = {
      clerkId: identity.subject,
      displayName: identity.name ?? "Learner",
      stage: args.stage,
      targetExams: args.targetExams,
      subjects: args.subjects,
      goals: args.goals,
      weakTopics: args.weakTopics,
      pushPermission: args.pushPermission,
      pushEnabled: args.pushEnabled,
      liveClassReminders: args.liveClassReminders,
      streakReminders: args.streakReminders,
      tournamentReminders: args.tournamentReminders,
      onboardingComplete: args.subjects.length > 0 && args.goals.length > 0,
      updatedAt: Date.now(),
    };

    if (existing) {
      await ctx.db.patch(existing._id, patch);
      return existing._id;
    }

    return await ctx.db.insert("learnerProfiles", {
      identityKey: identity.tokenIdentifier,
      ...patch,
    });
  },
});
