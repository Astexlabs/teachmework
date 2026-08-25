"use node";

import { v } from "convex/values";
import webpush from "web-push";

import { internal } from "./_generated/api";
import { internalAction } from "./_generated/server";

/**
 * Best effort by design: a lesson that built fine shouldn't be reported as
 * failed because someone revoked a notification permission months ago.
 */
export const tell = internalAction({
  args: {
    clerkId: v.string(),
    title: v.string(),
    body: v.string(),
    href: v.string(),
    // lets a repeat replace the one already sitting in the tray
    tag: v.optional(v.string()),
  },
  returns: v.null(),
  handler: async (ctx, { clerkId, title, body, href, tag }): Promise<null> => {
    const publicKey = process.env.VAPID_PUBLIC_KEY;
    const privateKey = process.env.VAPID_PRIVATE_KEY;
    if (!publicKey || !privateKey) return null;

    webpush.setVapidDetails(
      process.env.VAPID_SUBJECT ?? "mailto:hello@teachmework.com",
      publicKey,
      privateKey,
    );

    const subs = await ctx.runQuery(internal.pushSubscriptions.forClerk, {
      clerkId,
    });
    const payload = JSON.stringify({ title, body, href, tag });

    for (const sub of subs) {
      try {
        await webpush.sendNotification(
          {
            endpoint: sub.endpoint,
            keys: { p256dh: sub.p256dh, auth: sub.auth },
          },
          payload,
        );
      } catch (err) {
        // 404/410 means the browser threw the subscription away - so do we
        const code = (err as { statusCode?: number }).statusCode;
        if (code === 404 || code === 410) {
          await ctx.runMutation(internal.pushSubscriptions.drop, { id: sub._id });
        }
      }
    }
    return null;
  },
});
