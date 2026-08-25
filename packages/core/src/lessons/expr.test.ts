import { describe, expect, it } from "vitest";

import { evalExpr, exprEquiv, parseExpr } from "./expr";

const val = (src: string, env: Record<string, number> = {}) => {
  const n = parseExpr(src);
  if (!n) throw new Error(`failed to parse: ${src}`);
  return evalExpr(n, env);
};

describe("parseExpr / evalExpr", () => {
  it("does arithmetic with the usual precedence", () => {
    expect(val("2 + 3 * 4")).toBe(14);
    expect(val("(2 + 3) * 4")).toBe(20);
    expect(val("18 / 2")).toBe(9);
  });

  it("treats ^ as right associative and above unary minus", () => {
    expect(val("2^3^2")).toBe(512);
    expect(val("-3^2")).toBe(-9);
    expect(val("2^-1")).toBe(0.5);
  });

  it("handles implicit multiplication", () => {
    expect(val("2x", { x: 5 })).toBe(10);
    expect(val("3(x + 1)", { x: 2 })).toBe(9);
    expect(val("2sqrt(9)")).toBe(6);
  });

  it("knows functions and constants", () => {
    expect(val("sqrt(16)")).toBe(4);
    expect(val("ln(e)")).toBeCloseTo(1);
    expect(val("pi")).toBeCloseTo(Math.PI);
  });

  it("accepts unicode minus and times from a keypad", () => {
    expect(val("6 − 2")).toBe(4);
    expect(val("3 × 4")).toBe(12);
  });

  it("returns NaN for division by zero rather than Infinity", () => {
    expect(val("1/0")).toBeNaN();
  });

  it("rejects junk instead of throwing", () => {
    expect(parseExpr("2 +")).toBeNull();
    expect(parseExpr("(2")).toBeNull();
    expect(parseExpr("2 $ 3")).toBeNull();
    expect(parseExpr("")).toBeNull();
    expect(parseExpr("sqrt")).toBeNull();
  });

  it("does not evaluate anything outside the grammar", () => {
    expect(parseExpr("process.exit(1)")).toBeNull();
    expect(parseExpr("[1,2]")).toBeNull();
  });
});

describe("exprEquiv", () => {
  it("accepts a different but equal fraction", () => {
    expect(exprEquiv("2/4", "1/2", [], 0)).toBe(true);
    expect(exprEquiv("18/2", "9", [], 0)).toBe(true);
  });

  it("accepts a decimal for a fraction", () => {
    expect(exprEquiv("0.5", "1/2", [], 0.001)).toBe(true);
  });

  it("rejects a genuinely different value", () => {
    expect(exprEquiv("2/5", "1/2", [], 0)).toBe(false);
  });

  it("accepts a rearranged expression in x", () => {
    expect(exprEquiv("1 + x*x", "x^2 + 1", ["x"], 0)).toBe(true);
    expect(exprEquiv("x(x+2)", "x^2 + 2x", ["x"], 0)).toBe(true);
  });

  it("rejects an expression that differs in x", () => {
    expect(exprEquiv("x^2 + 2", "x^2 + 1", ["x"], 0)).toBe(false);
    expect(exprEquiv("2x", "x^2", ["x"], 0)).toBe(false);
  });

  it("treats matching undefined domains as agreement", () => {
    expect(exprEquiv("sqrt(x)", "sqrt(x)", ["x"], 0)).toBe(true);
  });

  it("rejects when only one side is undefined somewhere", () => {
    expect(exprEquiv("sqrt(x)", "abs(x)", ["x"], 0)).toBe(false);
  });

  it("rejects unparseable learner input", () => {
    expect(exprEquiv("x^", "x", ["x"], 0)).toBe(false);
  });
});
