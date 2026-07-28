import { describe, expect, it } from "vitest";

import { checkSlide } from "./check";
import { gradeSlide } from "./grade";
import type { Answer, Pair, WidgetConfig } from "./schema";

/**
 * A pair is (what is being filled, what fills it) - blank/slot on the left,
 * bank/token id on the right. The model authors answers that way because the
 * prompt says so, and check.ts validates ids that way. If a widget reports the
 * learner's answer the other way round, every pair fails to match and someone
 * who did it right is told they got it wrong.
 */
const blanks: WidgetConfig = {
  kind: "blanks",
  rows: [
    [
      { kind: "text", text: "$2x +$" },
      { kind: "blank", id: "gap1" },
      { kind: "text", text: "$= 14$" },
    ],
  ],
  bank: [
    { id: "t1", label: "x + 4" },
    { id: "t2", label: "x" },
    { id: "t3", label: "4" },
  ],
};

const dragToSlot: WidgetConfig = {
  kind: "dragToSlot",
  slots: [{ id: "s1", label: "numerator" }],
  tokens: [
    { id: "k1", label: "3" },
    { id: "k2", label: "8" },
  ],
};

// what the model writes, per the prompt: left is the gap, right is the tile
const blanksAnswer: Answer = {
  kind: "match",
  pairs: [{ left: "gap1", right: "t1" }],
};
const slotAnswer: Answer = {
  kind: "match",
  pairs: [{ left: "s1", right: "k1" }],
};

const res = (pairs: Pair[]) => ({ kind: "match" as const, pairs });

describe("pair orientation", () => {
  it("passes a blanks answer reported gap-first", () => {
    expect(gradeSlide(blanks, blanksAnswer, res([{ left: "gap1", right: "t1" }]))).toBe(
      true,
    );
  });

  it("passes a dragToSlot answer reported slot-first", () => {
    expect(gradeSlide(dragToSlot, slotAnswer, res([{ left: "s1", right: "k1" }]))).toBe(
      true,
    );
  });

  // the actual bug: the right tile in the right gap, reported backwards
  it("fails the same right answer reported tile-first", () => {
    expect(gradeSlide(blanks, blanksAnswer, res([{ left: "t1", right: "gap1" }]))).toBe(
      false,
    );
  });

  it("still fails a genuinely wrong tile", () => {
    expect(gradeSlide(blanks, blanksAnswer, res([{ left: "gap1", right: "t2" }]))).toBe(
      false,
    );
  });

  it("accepts the orientation check.ts validates against", () => {
    const problems = checkSlide({
      body: { kind: "interactive", prompt: "Fill it in.", widget: blanks },
      grader: { answer: blanksAnswer, xp: 5 },
    });
    expect(problems).toEqual([]);
  });
});
