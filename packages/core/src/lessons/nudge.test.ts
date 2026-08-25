import { describe, expect, it } from "vitest";

import { nudgeLine } from "./nudge";
import type { SlideBody } from "./schema";

const prose: SlideBody = { kind: "prose", text: "..." };
const choice: SlideBody = {
  kind: "interactive",
  prompt: "?",
  widget: { kind: "choice", multi: false, options: [{ id: "a", label: "a" }] },
};
const maths: SlideBody = {
  kind: "interactive",
  prompt: "?",
  widget: { kind: "mathInput" },
};

describe("nudgeLine", () => {
  it("offers a rewording on something they're only reading", () => {
    expect(nudgeLine(prose, 0)).toMatch(/another way/);
  });

  it("offers to work through a maths entry slide", () => {
    expect(nudgeLine(maths, 0)).toMatch(/together/);
  });

  it("offers a hint after one miss", () => {
    expect(nudgeLine(choice, 1)).toMatch(/hint/);
  });

  it("changes tack after repeated misses", () => {
    expect(nudgeLine(choice, 3)).toMatch(/another angle/);
  });

  it("always says something", () => {
    for (const body of [prose, choice, maths]) {
      for (const misses of [0, 1, 2, 5]) {
        expect(nudgeLine(body, misses).length).toBeGreaterThan(0);
      }
    }
  });
});
