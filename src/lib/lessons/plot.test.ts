import { describe, expect, it } from "vitest";

import { type Bounds, cropPlot, samplePlot } from "./plot";

const bounds: Bounds = {
  xMin: -5,
  xMax: 5,
  yMin: -5,
  yMax: 5,
  xStep: 1,
  yStep: 1,
};

describe("samplePlot", () => {
  it("draws a straight line", () => {
    const plot = samplePlot("2*x", bounds)!;
    expect(plot.kind).toBe("plot");
    expect(plot.points.length).toBeGreaterThan(100);
    const mid = plot.points.find((p) => Math.abs(p.x - 1) < 0.05)!;
    expect(mid.y).toBeCloseTo(2, 1);
  });

  it("leaves a gap at an asymptote instead of a spike", () => {
    const plot = samplePlot("1/(x-3)", bounds)!;
    // nothing absurd got through
    for (const p of plot.points) {
      expect(Math.abs(p.y)).toBeLessThan(20);
    }
    // and the curve is actually broken either side of x=3
    const near = plot.points.filter((p) => Math.abs(p.x - 3) < 0.2);
    expect(near.length).toBeLessThan(plot.points.length / 4);
  });

  it("never emits a non-finite point", () => {
    for (const expr of ["1/x", "sqrt(x)", "ln(x)", "tan(x)"]) {
      const plot = samplePlot(expr, bounds);
      for (const p of plot?.points ?? []) {
        expect(Number.isFinite(p.x)).toBe(true);
        expect(Number.isFinite(p.y)).toBe(true);
      }
    }
  });

  it("refuses an expression it can't parse", () => {
    expect(samplePlot("2 +* ", bounds)).toBeNull();
  });

  it("refuses a window that's inside out", () => {
    expect(samplePlot("x", { ...bounds, xMin: 5, xMax: -5 })).toBeNull();
  });

  it("gives up when almost nothing lands on screen", () => {
    expect(samplePlot("500", bounds)).toBeNull();
  });
});

describe("cropPlot", () => {
  const wide = samplePlot("x", bounds)!;

  it("keeps only the window asked for", () => {
    const near = cropPlot(wide, -1, 1)!;
    expect(near.xMin).toBe(-1);
    expect(near.xMax).toBe(1);
    for (const p of near.points) {
      expect(p.x).toBeGreaterThanOrEqual(-1);
      expect(p.x).toBeLessThanOrEqual(1);
    }
  });

  it("refits the vertical range to what's left", () => {
    const near = cropPlot(wide, -1, 1)!;
    expect(near.yMax).toBeLessThan(bounds.yMax);
  });

  it("refuses a crop with too little left to draw", () => {
    expect(cropPlot(wide, 4.99, 5)).toBeNull();
  });
});
