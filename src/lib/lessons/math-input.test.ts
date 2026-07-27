import { describe, expect, it } from "vitest";

import { applyKey, hasMath, MATH_KEYS, toLatex } from "./math-input";

describe("applyKey", () => {
  it("drops the caret in the numerator", () => {
    const out = applyKey("", 0, 0, "$1/$2");
    expect(out.value).toBe("/");
    expect(out.caret).toBe(0);
  });

  it("wraps a selection and moves to the next slot", () => {
    const out = applyKey("1", 0, 1, "$1/$2");
    expect(out.value).toBe("1/");
    expect(out.caret).toBe(2);
  });

  it("wraps a selection in a root and lands after it", () => {
    const out = applyKey("9", 0, 1, "√($1)");
    expect(out.value).toBe("√(9)");
    expect(out.caret).toBe(out.value.length);
  });

  it("inserts at the caret, not at the end", () => {
    const out = applyKey("area is  r^2", 8, 8, "π");
    expect(out.value).toBe("area is π r^2");
  });

  it("replaces the selection rather than keeping it twice", () => {
    expect(applyKey("abc", 1, 2, "π").value).toBe("aπc");
  });

  it("every key lands the caret inside what it wrote", () => {
    for (const key of MATH_KEYS) {
      const out = applyKey("", 0, 0, key.tpl);
      expect(out.caret).toBeGreaterThanOrEqual(0);
      expect(out.caret).toBeLessThanOrEqual(out.value.length);
    }
  });

  it("only ever writes characters a learner can read", () => {
    for (const key of MATH_KEYS) {
      expect(key.tpl).not.toContain("\\");
    }
  });
});

describe("toLatex", () => {
  it("makes a real fraction, taking the whole bracket as denominator", () => {
    expect(toLatex("1/(x-3)")).toBe("\\(\\frac{1}{x - 3}\\)");
  });

  it("reads a root", () => {
    expect(toLatex("√(9)")).toBe("\\(\\sqrt{9}\\)");
  });

  it("braces a power", () => {
    expect(toLatex("x^10")).toBe("\\(x^{10}\\)");
  });

  it("leaves ordinary words alone", () => {
    expect(toLatex("why can't x be 3?")).toBe("why can't x be 3?");
  });

  it("leaves a half-finished expression as typed", () => {
    expect(toLatex("1/(x-")).toBe("1/(x-");
  });

  it("keeps the words around the maths", () => {
    expect(toLatex("is 1/2 right?")).toBe("is \\(\\frac{1}{2}\\) right?");
  });

  it("never emits a backslash for a message with no maths", () => {
    expect(toLatex("I don't get this at all")).not.toContain("\\");
  });

  it("brackets a sum inside a product", () => {
    expect(toLatex("2*(x+1)")).toBe("\\(2 \\cdot \\left(x + 1\\right)\\)");
  });

  it("carries a relation across to latex", () => {
    expect(toLatex("√(9) ≤ 4")).toContain("\\le");
  });

  it("turns pi and times into commands", () => {
    const out = toLatex("2 × π");
    expect(out).toContain("\\cdot");
    expect(out).toContain("\\pi");
  });
});

describe("hasMath", () => {
  it.each(["√(9)", "x^2", "π r", "2 + 2", "a ≤ b", "1/2"])("spots %s", (src) =>
    expect(hasMath(src)).toBe(true),
  );

  it.each(["why can't x be 3?", "I don't get it", ""])(
    "leaves %s alone",
    (src) => expect(hasMath(src)).toBe(false),
  );
});
