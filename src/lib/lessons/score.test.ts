import { describe, expect, it } from "vitest";

import { scorePaper, verdictFor } from "./score";

describe("scorePaper", () => {
  it("counts the marks", () => {
    expect(scorePaper([true, false, true, true])).toEqual({
      right: 3,
      total: 4,
      percent: 75,
      xp: 15,
    });
  });

  it("gives a percentage so papers of different lengths compare", () => {
    expect(scorePaper(Array(7).fill(true)).percent).toBe(100);
    expect(scorePaper(Array(12).fill(true)).percent).toBe(100);
    expect(scorePaper([true, true, false, false]).percent).toBe(50);
  });

  it("pays only for what was right", () => {
    expect(scorePaper([false, false, false]).xp).toBe(0);
    expect(scorePaper([true, false]).xp).toBe(5);
  });

  // an empty paper is a bug elsewhere, but it must not divide by zero
  it("survives a paper with nothing on it", () => {
    expect(scorePaper([])).toEqual({ right: 0, total: 0, percent: 0, xp: 0 });
  });
});

describe("verdictFor", () => {
  it("saves the top line for a clean sheet", () => {
    expect(verdictFor(100)).toBe("Every one");
    expect(verdictFor(99)).not.toBe("Every one");
  });

  it("has something to say at every level", () => {
    for (const p of [0, 20, 40, 55, 60, 79, 80, 95, 100]) {
      expect(verdictFor(p).length).toBeGreaterThan(0);
    }
  });

  it("doesn't call a low score a failure", () => {
    expect(verdictFor(10)).not.toMatch(/bad|fail|poor|wrong/i);
  });
});
