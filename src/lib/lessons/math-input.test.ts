import { describe, expect, it } from "vitest";

import { applyKey, exprToLatex } from "./math-input";

describe("applyKey", () => {
  it("lands the caret in the first empty slot", () => {
    const out = applyKey("", 0, 0, "\\($1\\) ");
    expect(out.value).toBe("\\(\\) ");
    expect(out.caret).toBe(2);
  });

  it("wraps a selection and moves to the next slot", () => {
    const out = applyKey("x+1", 0, 3, "\\frac{$1}{$2}");
    expect(out.value).toBe("\\frac{x+1}{}");
    expect(out.caret).toBe("\\frac{x+1}{".length);
  });

  it("inserts at the caret, not at the end", () => {
    const out = applyKey("why is  hard?", 7, 7, "\\(x\\)");
    expect(out.value).toBe("why is \\(x\\) hard?");
  });

  it("puts the caret after a template with no slots", () => {
    expect(applyKey("", 0, 0, "\\pi").caret).toBe(3);
  });

  it("replaces the selection rather than keeping it twice", () => {
    expect(applyKey("abc", 1, 2, "\\pi").value).toBe("a\\pic");
  });

  it("lands the caret after what a maths field inserts, ready for words", () => {
    const out = applyKey("is ", 3, 3, "\\(\\frac{1}{2}\\) ");
    expect(out.value).toBe("is \\(\\frac{1}{2}\\) ");
    expect(out.caret).toBe(out.value.length);
  });
});

describe("exprToLatex", () => {
  it("gives sqrt real braces, not brackets", () => {
    expect(exprToLatex("sqrt(9)")).toBe("\\sqrt{9}");
  });

  it("handles a nested call", () => {
    expect(exprToLatex("sqrt(sqrt(16))")).toBe("\\sqrt{\\sqrt{16}}");
  });

  it("makes a real fraction, taking the whole bracket as denominator", () => {
    expect(exprToLatex("1/(x-3)")).toBe("\\frac{1}{x - 3}");
  });

  it("brackets a sum inside a product", () => {
    expect(exprToLatex("2*(x+1)")).toBe("2 \\cdot \\left(x + 1\\right)");
  });

  it("braces a multi-character exponent", () => {
    expect(exprToLatex("x^10")).toBe("x^{10}");
  });

  it("turns pi into a symbol", () => {
    expect(exprToLatex("2*pi")).toContain("\\pi");
  });

  it("hands back a half-typed answer untouched", () => {
    expect(exprToLatex("sqrt(9")).toBe("sqrt(9");
  });

  it("leaves plain arithmetic alone", () => {
    expect(exprToLatex("2+2")).toBe("2 + 2");
  });
});
