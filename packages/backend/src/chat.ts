import { v } from "convex/values";

import { chatTitle } from "@teachmework/core/lessons/chat-title";
import { figure, slideResponse, widgetConfig } from "@teachmework/core/lessons/schema";
import { internal } from "./_generated/api";
import {
  internalMutation,
  internalQuery,
  mutation,
  query,
} from "./_generated/server";

const MAX_MESSAGE = 2000;

const line = v.object({
  from: v.union(v.literal("them"), v.literal("you")),
  text: v.string(),
});

// grader stripped - it is the answer key to the question being asked, exactly
// like publicSlide() does for slides
const shown = v.union(
  v.null(),
  v.object({
    prompt: v.string(),
    widget: widgetConfig,
    figure: v.optional(figure),
  }),
);

export const mine = query({
  args: {},
  returns: v.array(
    v.object({
      _id: v.id("learningChats"),
      title: v.string(),
      updatedAt: v.number(),
    }),
  ),
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) return [];

    const rows = await ctx.db
      .query("learningChats")
      .withIndex("by_clerk_updated", (q) => q.eq("clerkId", identity.subject))
      .order("desc")
      .take(30);

    return rows.map((c) => ({
      _id: c._id,
      title: c.title,
      updatedAt: c.updatedAt,
    }));
  },
});

export const one = query({
  args: { chatId: v.id("learningChats") },
  returns: v.union(
    v.null(),
    v.object({
      _id: v.id("learningChats"),
      title: v.string(),
      transcript: v.array(line),
      suggestions: v.array(v.string()),
      pending: shown,
      lessonId: v.union(v.id("learningLessons"), v.null()),
    }),
  ),
  handler: async (ctx, { chatId }) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) return null;

    const chat = await ctx.db.get(chatId);
    if (!chat || chat.clerkId !== identity.subject) return null;

    return {
      _id: chat._id,
      title: chat.title,
      transcript: chat.transcript ?? [],
      suggestions: chat.suggestions ?? [],
      pending: chat.pending
        ? {
            prompt: chat.pending.prompt,
            widget: chat.pending.widget,
            figure: chat.pending.figure,
          }
        : null,
      lessonId: chat.lessonId ?? null,
    };
  },
});

/** Starts one if there isn't one yet, then hands the turn to the agent. */
export const send = mutation({
  args: {
    chatId: v.optional(v.id("learningChats")),
    message: v.string(),
  },
  returns: v.id("learningChats"),
  handler: async (ctx, { chatId, message }) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("not signed in");

    const said = message.trim().slice(0, MAX_MESSAGE);
    if (!said) throw new Error("say something first");

    let id = chatId;
    if (id) {
      const chat = await ctx.db.get(id);
      if (!chat || chat.clerkId !== identity.subject) {
        throw new Error("that chat isn't yours");
      }
    } else {
      const now = Date.now();
      id = await ctx.db.insert("learningChats", {
        clerkId: identity.subject,
        title: chatTitle(said),
        messages: "[]",
        startedAt: now,
        updatedAt: now,
      });
    }

    await ctx.scheduler.runAfter(0, internal.chatGen.chatTurn, {
      chatId: id,
      said,
    });
    return id;
  },
});

/** Answering the question it parked on. */
export const answer = mutation({
  args: { chatId: v.id("learningChats"), response: slideResponse },
  returns: v.null(),
  handler: async (ctx, { chatId, response }) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("not signed in");

    const chat = await ctx.db.get(chatId);
    if (!chat || chat.clerkId !== identity.subject) {
      throw new Error("that chat isn't yours");
    }
    if (!chat.pending) throw new Error("nothing to answer");

    await ctx.scheduler.runAfter(0, internal.chatGen.chatTurn, {
      chatId,
      response,
    });
    return null;
  },
});

export const read = internalQuery({
  args: { chatId: v.id("learningChats") },
  returns: v.union(
    v.null(),
    v.object({
      clerkId: v.string(),
      messages: v.string(),
      transcript: v.array(line),
      pending: v.union(
        v.null(),
        v.object({
          toolCallId: v.string(),
          prompt: v.string(),
          widget: widgetConfig,
          grader: v.optional(v.any()),
        }),
      ),
    }),
  ),
  handler: async (ctx, { chatId }) => {
    const chat = await ctx.db.get(chatId);
    if (!chat) return null;

    return {
      clerkId: chat.clerkId,
      messages: chat.messages,
      transcript: chat.transcript ?? [],
      pending: chat.pending
        ? {
            toolCallId: chat.pending.toolCallId,
            prompt: chat.pending.prompt,
            widget: chat.pending.widget,
            grader: chat.pending.grader,
          }
        : null,
    };
  },
});

export const save = internalMutation({
  args: {
    chatId: v.id("learningChats"),
    messages: v.string(),
    transcript: v.array(line),
    suggestions: v.array(v.string()),
    pending: v.optional(
      v.object({
        toolCallId: v.string(),
        prompt: v.string(),
        widget: widgetConfig,
        figure: v.optional(figure),
        grader: v.optional(v.any()),
      }),
    ),
  },
  returns: v.null(),
  handler: async (ctx, { chatId, messages, transcript, suggestions, pending }) => {
    await ctx.db.patch(chatId, {
      messages,
      transcript,
      suggestions,
      pending,
      updatedAt: Date.now(),
    });
    return null;
  },
});

export const linkLesson = internalMutation({
  args: { chatId: v.id("learningChats"), lessonId: v.id("learningLessons") },
  returns: v.null(),
  handler: async (ctx, { chatId, lessonId }) => {
    await ctx.db.patch(chatId, { lessonId });
    return null;
  },
});
