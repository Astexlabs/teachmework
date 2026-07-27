import { evalExpr, parseExpr } from "./expr";
import type { Figure } from "./schema";

type Plot = Extract<Figure, { kind: "plot" }>;

export type Bounds = {
  xMin: number;
  xMax: number;
  yMin: number;
  yMax: number;
  xStep: number;
  yStep: number;
};

const SAMPLES = 160;
const round = (n: number) => Number(n.toFixed(4));

/**
 * Turns an expression into a drawable curve. The model only ever writes the
 * expression - sampling happens here, because asking a model for 160 accurate
 * points is asking for a wrong graph.
 *
 * Values that run off the top or bottom are dropped rather than clamped, so a
 * curve near an asymptote leaves a gap instead of a spike, and FunctionPlot
 * lifts the pen across it.
 */
export function samplePlot(expr: string, b: Bounds): Plot | null {
  const node = parseExpr(expr);
  if (!node) return null;
  if (!(b.xMax > b.xMin) || !(b.yMax > b.yMin)) return null;

  const slack = (b.yMax - b.yMin) * 0.25;
  const points: { x: number; y: number }[] = [];

  for (let i = 0; i <= SAMPLES; i++) {
    const x = b.xMin + (i / SAMPLES) * (b.xMax - b.xMin);
    const y = evalExpr(node, { x });
    if (!Number.isFinite(y)) continue;
    if (y < b.yMin - slack || y > b.yMax + slack) continue;
    points.push({ x: round(x), y: round(y) });
  }

  // too little of it lands on screen to be worth showing
  return points.length >= 8 ? { kind: "plot", points, ...b } : null;
}

/**
 * Narrows an existing plot to a window. Used when the companion wants to zoom
 * into the interesting part of the slide's own graph - the points are already
 * sampled, so this is a crop rather than a redraw.
 */
export function cropPlot(plot: Plot, xMin: number, xMax: number): Plot | null {
  if (!(xMax > xMin)) return null;

  const points = plot.points.filter((p) => p.x >= xMin && p.x <= xMax);
  if (points.length < 8) return null;

  const ys = points.map((p) => p.y);
  const lo = Math.min(...ys);
  const hi = Math.max(...ys);
  const pad = (hi - lo || 1) * 0.15;

  return {
    kind: "plot",
    points,
    xMin,
    xMax,
    yMin: Math.floor(lo - pad),
    yMax: Math.ceil(hi + pad),
    xStep: plot.xStep,
    yStep: plot.yStep,
  };
}
