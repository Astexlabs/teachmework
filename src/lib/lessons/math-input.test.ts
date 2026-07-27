import { describe, expect, it } from "vitest";

import {
  applyKey,
  exprToLatex,
  hasMath,
  insideMath,
  keyFor,
  MATH_KEYS,
} from "./math-input";

describe("applyKey", () => {
  it("drops the caret inside the numerator", () => {
    const out = applyKey("", 0, 0, "\\frac{$1}{$2}");
    expect(out.value).toBe("\\frac{}{}");
    expect(out.caret).toBe("\\frac{".length);
  });

  it("wraps a selection and moves the caret to the next slot", () => {
    const out = applyKey("x+1", 0, 3, "\\frac{$1}{$2}");
    expect(out.value).toBe("\\frac{x+1}{}");
    expect(out.caret).toBe("\\frac{x+1}{".length);
  });

  it("wraps a selection in a root and lands after it", () => {
    const out = applyKey("9", 0, 1, "\\sqrt{$1}");
    expect(out.value).toBe("\\sqrt{9}");
    expect(out.caret).toBe(out.value.length);
  });

  it("inserts at the caret, not at the end", () => {
    const out = applyKey("why is  hard?", 7, 7, "\\pi");
    expect(out.value).toBe("why is \\pi hard?");
    expect(out.caret).toBe(7 + "\\pi".length);
  });

  it("puts the caret after a key with no slots", () => {
    const out = applyKey("", 0, 0, "\\le");
    expect(out.caret).toBe(3);
  });

  it("replaces the selection rather than keeping it twice", () => {
    const out = applyKey("abc", 1, 2, "\\pi");
    expect(out.value).toBe("a\\pic");
  });

  it("every key lands the caret inside the text it wrote", () => {
    for (const key of MATH_KEYS) {
      const out = applyKey("", 0, 0, key.tpl);
      expect(out.caret).toBeGreaterThanOrEqual(0);
      expect(out.caret).toBeLessThanOrEqual(out.value.length);
    }
  });
});

describe("exprToLatex", () => {
  it("gives sqrt real braces, not brackets", () => {
    expect(exprToLatex("sqrt(9)")).toBe("\\sqrt{9}");
  });

  it("handles a nested call", () => {
    expect(exprToLatex("sqrt(sqrt(16))")).toBe("\\sqrt{\\sqrt{16}}");
  });

  it("keeps what surrounds the call", () => {
    expect(exprToLatex("2*sqrt(9)+1")).toBe("2\\cdot \\sqrt{9}+1");
  });

  it("turns pi and star into symbols", () => {
    expect(exprToLatex("2*pi")).toBe("2\\cdot \\pi ");
  });

  it("braces a multi-character exponent", () => {
    expect(exprToLatex("x^10")).toBe("x^{10}");
  });

  it("leaves a single-character exponent alone", () => {
    expect(exprToLatex("x^2")).toBe("x^2");
  });

  it("survives an unclosed bracket", () => {
    expect(() => exprToLatex("sqrt(9")).not.toThrow();
  });

  it("leaves plain arithmetic alone", () => {
    expect(exprToLatex("2+2")).toBe("2+2");
  });
});

describe("hasMath", () => {
  it.each([
    "\\frac{1}{2}",
    "\\sqrt{9}",
    "x^{2}",
    "a_1",
    "\\pi r",
    "\\(x\\)",
    "\\[y\\]",
  ])("spots %s", (src) => expect(hasMath(src)).toBe(true));

  it.each(["why can't x be 3?", "2 + 2 is 4", ""])(
    "leaves %s alone",
    (src) => expect(hasMath(src)).toBe(false),
  );
});

describe("insideMath", () => {
  it("knows an unclosed \\( means we're in maths", () => {
    expect(insideMath("so \\(x + ", 9)).toBe(true);
  });

  it("knows a closed one means we're back in prose", () => {
    expect(insideMath("so \\(x\\) and ", 12)).toBe(false);
  });

  it("treats plain prose as prose", () => {
    expect(insideMath("why is x odd", 6)).toBe(false);
  });
});

describe("keyFor", () => {
  it("brings delimiters along in the middle of a sentence", () => {
    expect(keyFor("\\frac{$1}{$2}", "why is ", 7)).toBe("\\(\\frac{$1}{$2}\\)");
  });

  it("delimits a power, which needs maths mode", () => {
    expect(keyFor("^{$1}", "x", 1)).toBe("\\(^{$1}\\)");
  });

  it("goes in bare once we're already inside maths", () => {
    expect(keyFor("\\frac{$1}{$2}", "\\(x + ", 6)).toBe("\\frac{$1}{$2}");
  });

  it("never wraps a delimiter key in itself", () => {
    expect(keyFor("\\($1\\)", "hi ", 3)).toBe("\\($1\\)");
    expect(keyFor("\\[$1\\]", "hi ", 3)).toBe("\\[$1\\]");
  });

  it("leaves a plain bracket as plain text", () => {
    expect(keyFor("($1)", "hi ", 3)).toBe("($1)");
  });

  it("produces something MathText will actually typeset", () => {
    const tpl = keyFor("\\pi", "area is ", 8);
    const { value } = applyKey("area is ", 8, 8, tpl);
    expect(value).toBe("area is \\(\\pi\\)");
    expect(hasMath(value)).toBe(true);
  });
});
