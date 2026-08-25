import { describe, expect, it } from "vitest";

import { api } from "@teachmework/backend/api";
import { slideBody } from "@teachmework/core/lessons/schema";
import { MAX_GENS_PER_DAY } from "@teachmework/core/lessons/limits";

import { getConvexUrl } from "./env";

describe("mobile -> backend wiring", () => {
  it("the api surface the smoke screen calls exists", () => {
    expect(api.notifPrefs.mine).toBeDefined();
    expect(api.learning.home).toBeDefined();
    expect(api.pushSubscriptions.swap).toBeDefined();
  });

  it("core domain logic rides along", () => {
    expect(MAX_GENS_PER_DAY).toBeGreaterThan(0);
    expect(slideBody.kind).toBe("union");
  });

  it("convex url flows from env", () => {
    process.env.EXPO_PUBLIC_CONVEX_URL = "https://x.convex.cloud";
    expect(getConvexUrl()).toBe("https://x.convex.cloud");
    delete process.env.EXPO_PUBLIC_CONVEX_URL;
  });
});
