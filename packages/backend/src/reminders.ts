import { v } from "convex/values";

import { internal } from "./_generated/api";
import { Doc } from "./_generated/dataModel";
import { internalMutation, MutationCtx } from "./_generated/server";

const DAY_MS = 86_400_000;

// the sweep runs on a cron, so a due window has to be wider than the gap
// between ticks or a reminder falls between two of them
export const WINDOW_MINS = 30;

type Clock = { day: number; minuteOfDay: number; dayKey: number };

/** Where the learner's own clock is right now. */
export function clockAt(now: number, tzOffset: number): Clock {
  const local = new Date(now + tzOffset * 60_000);
  return {
    day: local.getUTCDay(),
    minuteOfDay: local.getUTCHours() * 60 + local.getUTCMinutes(),
    dayKey: Math.floor((now + tzOffset * 60_000) / DAY_MS),
  };
}

type Due = Pick<
  Doc<"notifPrefs">,
  "reminders" | "days" | "minuteOfDay" | "tzOffset" | "lastSentAt"
>;

/** One reminder per local day, and only inside the window they picked. */
export function isDue(pref: Due, now: number): boolean {
  if (!pref.reminders || pref.days.length === 0) return false;

  const clock = clockAt(now, pref.tzOffset);
  if (!pref.days.includes(clock.day)) return false;

  const since = clock.minuteOfDay - pref.minuteOfDay;
  if (since < 0 || since >= WINDOW_MINS) return false;

  if (pref.lastSentAt === undefined) return true;
  return clockAt(pref.lastSentAt, pref.tzOffset).dayKey !== clock.dayKey;
}

async function studiedToday(ctx: MutationCtx, clerkId: string, now: number, tzOffset: number) {
  const today = clockAt(now, tzOffset).dayKey;
  const done = await ctx.db
    .query("learningProgress")
    .withIndex("by_clerk", (q) => q.eq("clerkId", clerkId))
    .collect();

  return done.some((d) => clockAt(d.completedAt, tzOffset).dayKey === today);
}

const lines = [
  "A few minutes is enough to keep the streak alive.",
  "Pick up where you left off - it's still warm.",
  "One lesson today beats five on Sunday.",
  "Your next lesson is waiting whenever you are.",
];

export const sweep = internalMutation({
  args: { now: v.optional(v.number()) },
  returns: v.null(),
  handler: async (ctx, args): Promise<null> => {
    const now = args.now ?? Date.now();
    const prefs = await ctx.db
      .query("notifPrefs")
      .withIndex("by_reminders", (q) => q.eq("reminders", true))
      .collect();

    for (const pref of prefs) {
      if (!isDue(pref, now)) continue;

      // stamped either way - someone who already studied has had their turn
      // for today and shouldn't be re-checked every tick until midnight
      await ctx.db.patch(pref._id, { lastSentAt: now });
      if (await studiedToday(ctx, pref.clerkId, now, pref.tzOffset)) continue;

      await ctx.scheduler.runAfter(0, internal.push.tell, {
        clerkId: pref.clerkId,
        title: "Ready for today's bit?",
        body: lines[clockAt(now, pref.tzOffset).dayKey % lines.length],
        href: "/learn",
        tag: "study-reminder",
      });
    }
    return null;
  },
});
