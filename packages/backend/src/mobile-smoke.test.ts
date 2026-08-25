/// <reference types="vite/client" />
// @vitest-environment edge-runtime
import { convexTest } from "convex-test";
import { describe, expect, it } from "vitest";

import { api } from "./_generated/api";
import schema from "./schema";

const modules = import.meta.glob("./**/*.ts");

// what the mobile smoke screen does on a cold start: anonymous client,
// no clerk token yet - the backend has to answer sanely anyway
describe("mobile cold-start flow", () => {
  it("notifPrefs.mine answers with defaults when unauthenticated", async () => {
    const t = convexTest(schema, modules);
    const prefs = await t.run(async (ctx) =>
      ctx.runQuery(api.notifPrefs.mine, {}),
    );
    expect(prefs.reminders).toBe(false);
    expect(prefs.minuteOfDay).toBe(19 * 60);
    expect(prefs.days).toEqual([1, 2, 3, 4, 5]);
  });

  it("pushSubscriptions.swap is a safe no-op for an unknown endpoint", async () => {
    const t = convexTest(schema, modules);
    const out = await t.run(async (ctx) =>
      ctx.runMutation(api.pushSubscriptions.swap, {
        oldEndpoint: "https://push.example/old",
        endpoint: "https://push.example/new",
        p256dh: "k",
        auth: "a",
      }),
    );
    expect(out).toBeNull();
  });
});
