"use client";

import type { Figure } from "#/lib/lessons/schema";

const W = 400;
const H = 320;
const PAD = 6;

export function FunctionPlot({ plot }: { plot: Extract<Figure, { kind: "plot" }> }) {
  const { points, xMin, xMax, yMin, yMax, xStep, yStep } = plot;

  const sx = (x: number) => PAD + ((x - xMin) / (xMax - xMin)) * (W - PAD * 2);
  const sy = (y: number) => H - PAD - ((y - yMin) / (yMax - yMin)) * (H - PAD * 2);

  const ticksFrom = (min: number, max: number, step: number) => {
    const out: number[] = [];
    for (let v = Math.ceil(min / step) * step; v <= max + 1e-9; v += step) {
      out.push(Number(v.toFixed(6)));
    }
    return out;
  };
  const xTicks = ticksFrom(xMin, xMax, xStep);
  const yTicks = ticksFrom(yMin, yMax, yStep);

  const d = points
    .map((p, i) => `${i === 0 ? "M" : "L"}${sx(p.x).toFixed(2)} ${sy(p.y).toFixed(2)}`)
    .join(" ");

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full max-w-[360px]" role="img">
      {xTicks.map((t) => (
        <line
          key={`gx${t}`}
          x1={sx(t)}
          y1={PAD}
          x2={sx(t)}
          y2={H - PAD}
          stroke="#f5f4ef"
          strokeOpacity={0.08}
        />
      ))}
      {yTicks.map((t) => (
        <line
          key={`gy${t}`}
          x1={PAD}
          y1={sy(t)}
          x2={W - PAD}
          y2={sy(t)}
          stroke="#f5f4ef"
          strokeOpacity={0.08}
        />
      ))}

      <line x1={PAD} y1={sy(0)} x2={W - PAD} y2={sy(0)} stroke="#f5f4ef" strokeWidth={1.5} />
      <line x1={sx(0)} y1={PAD} x2={sx(0)} y2={H - PAD} stroke="#f5f4ef" strokeWidth={1.5} />

      {xTicks
        .filter((t) => t !== 0)
        .map((t) => (
          <text
            key={`tx${t}`}
            x={sx(t)}
            y={sy(0) + 16}
            textAnchor="middle"
            className="fill-[#f5f4ef]/60"
            fontSize={12}
          >
            {t}
          </text>
        ))}
      {yTicks
        .filter((t) => t !== 0)
        .map((t) => (
          <text
            key={`ty${t}`}
            x={sx(0) - 8}
            y={sy(t) + 4}
            textAnchor="end"
            className="fill-[#f5f4ef]/60"
            fontSize={12}
          >
            {t}
          </text>
        ))}

      <path d={d} fill="none" stroke="#6b8afd" strokeWidth={3} strokeLinejoin="round" />
    </svg>
  );
}
