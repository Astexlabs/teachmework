import { v } from "convex/values";

import { Doc } from "./_generated/dataModel";
import {
  internalMutation,
  internalQuery,
  mutation,
  query,
} from "./_generated/server";

export const listMine = query({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) return [];

    return await ctx.db
      .query("pushSubscriptions")
      .withIndex("by_identity_key", (q) =>
        q.eq("identityKey", identity.tokenIdentifier),
      )
      .collect();
  },
});

export const save = mutation({
  args: {
    endpoint: v.string(),
    p256dh: v.string(),
    auth: v.string(),
    userAgent: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");

    const existing = await ctx.db
      .query("pushSubscriptions")
      .withIndex("by_endpoint", (q) => q.eq("endpoint", args.endpoint))
      .unique();

    const patch = {
      identityKey: identity.tokenIdentifier,
      clerkId: identity.subject,
      endpoint: args.endpoint,
      p256dh: args.p256dh,
      auth: args.auth,
      userAgent: args.userAgent,
      updatedAt: Date.now(),
    };

    if (existing) {
      await ctx.db.patch(existing._id, patch);
      return existing._id;
    }

    return await ctx.db.insert("pushSubscriptions", {
      ...patch,
      createdAt: Date.now(),
    });
  },
});

export const remove = mutation({
  args: {
    endpoint: v.string(),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");

    const existing = await ctx.db
      .query("pushSubscriptions")
      .withIndex("by_endpoint", (q) => q.eq("endpoint", args.endpoint))
      .unique();

    if (!existing || existing.identityKey !== identity.tokenIdentifier) return null;

    await ctx.db.delete(existing._id);
    return existing._id;
  },
});

/**
 * The browser can retire a subscription on its own. The service worker gets a
 * new one and hands both endpoints over - no session in that context, so the
 * old endpoint is what proves which row to move.
 */
export const swap = mutation({
  args: {
    oldEndpoint: v.string(),
    endpoint: v.string(),
    p256dh: v.string(),
    auth: v.string(),
  },
  returns: v.null(),
  handler: async (ctx, args) => {
    const existing = await ctx.db
      .query("pushSubscriptions")
      .withIndex("by_endpoint", (q) => q.eq("endpoint", args.oldEndpoint))
      .unique();
    if (!existing) return null;

    await ctx.db.patch(existing._id, {
      endpoint: args.endpoint,
      p256dh: args.p256dh,
      auth: args.auth,
      updatedAt: Date.now(),
    });
    return null;
  },
});

export const forClerk = internalQuery({
  args: { clerkId: v.string() },
  returns: v.array(
    v.object({
      _id: v.id("pushSubscriptions"),
      endpoint: v.string(),
      p256dh: v.string(),
      auth: v.string(),
    }),
  ),
  handler: async (ctx, { clerkId }) => {
    const shape = (s: Doc<"pushSubscriptions">) => ({
      _id: s._id,
      endpoint: s.endpoint,
      p256dh: s.p256dh,
      auth: s.auth,
    });

    const rows = await ctx.db
      .query("pushSubscriptions")
      .withIndex("by_clerk", (q) => q.eq("clerkId", clerkId))
      .collect();
    if (rows.length > 0) return rows.map(shape);

    // rows saved before clerkId existed: identityKey ends in the subject
    const all = await ctx.db.query("pushSubscriptions").collect();
    return all.filter((s) => s.identityKey.endsWith(clerkId)).map(shape);
  },
});

export const drop = internalMutation({
  args: { id: v.id("pushSubscriptions") },
  returns: v.null(),
  handler: async (ctx, { id }) => {
    await ctx.db.delete(id);
    return null;
  },
});
