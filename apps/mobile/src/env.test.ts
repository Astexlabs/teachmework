import { describe, expect, it } from "vitest";

import { getConvexUrl } from "./env";

describe("getConvexUrl", () => {
  it("empty when unconfigured, so the screen can say so", () => {
    delete process.env.EXPO_PUBLIC_CONVEX_URL;
    expect(getConvexUrl()).toBe("");
  });

  it("picks up EXPO_PUBLIC_CONVEX_URL", () => {
    process.env.EXPO_PUBLIC_CONVEX_URL = "https://some-deploy.convex.cloud";
    expect(getConvexUrl()).toBe("https://some-deploy.convex.cloud");
    delete process.env.EXPO_PUBLIC_CONVEX_URL;
  });
});
