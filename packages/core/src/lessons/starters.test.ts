import { describe, expect, it } from "vitest";

import type { SlideBody } from "./schema";
import { starters } from "./starters";

const prose: SlideBody = { kind: "prose", text: "..." };
const choice: SlideBody = {
  kind: "interactive",
  prompt: "?",
  widget: { kind: "choice", multi: false, options: [{ id: "a", label: "a" }] },
};
const maths: SlideBody = {
  kind: "interactive",
  prompt: "?",
  widget: { kind: "numeric" },
};

describe("starters", () => {
  it("always offers two or three, short enough to fit a chip", () => {
    for (const body of [prose, choice, maths]) {
      for (const misses of [0, 1, 3]) {
        const out = starters(body, misses);
        expect(out.length).toBeGreaterThanOrEqual(2);
        expect(out.length).toBeLessThanOrEqual(3);
        for (const s of out) expect(s.length).toBeLessThanOrEqual(36);
      }
    }
  });

  it("shifts to repair once they've got it wrong", () => {
    expect(starters(choice, 1).join(" ")).toMatch(/wrong|hint/i);
  });

  it("offers to work through a number entry rather than just explain", () => {
    expect(starters(maths, 0).join(" ")).toMatch(/walk me through|where do i start/i);
  });

  it("never repeats an option", () => {
    const out = starters(prose, 0);
    expect(new Set(out).size).toBe(out.length);
  });
});
