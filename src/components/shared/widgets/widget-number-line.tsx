"use client";

import { useRef } from "react";

export function WidgetNumberLine({
  min,
  max,
  step,
  ticks,
  value,
  locked,
  onChange,
}: {
  min: number;
  max: number;
  step: number;
  ticks?: { at: number; text: string }[];
  value: number;
  locked: boolean;
  onChange: (next: number) => void;
}) {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const pct = (n: number) => ((n - min) / (max - min)) * 100;

  const place = (clientX: number) => {
    const el = trackRef.current;
    if (!el || locked) return;
    const r = el.getBoundingClientRect();
    const frac = Math.min(1, Math.max(0, (clientX - r.left) / r.width));
    const snapped = Math.round((min + frac * (max - min)) / step) * step;
    // round-trip through a fixed string so a 0.1 step can't hand the grader
    // 0.30000000000000004 and fail a zero-tolerance answer
    onChange(Number(Math.min(max, Math.max(min, snapped)).toFixed(6)));
  };

  const placed = Number.isFinite(value);

  return (
    <div className="w-full pt-10 pb-2">
      <div
        ref={trackRef}
        onPointerDown={(e) => {
          if (locked) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          place(e.clientX);
        }}
        onPointerMove={(e) => {
          if (e.buttons !== 0) place(e.clientX);
        }}
        className={`relative h-2 w-full rounded-full bg-white/15 ${
          locked ? "cursor-default" : "cursor-pointer"
        }`}
      >
        {ticks?.map((t) => (
          <div
            key={t.text}
            className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2"
            style={{ left: `${pct(t.at)}%` }}
          >
            <div className="mx-auto h-4 w-0.5 bg-white/30" />
            <span className="mt-2 block whitespace-nowrap text-xs font-semibold text-[#f5f4ef]/40">
              {t.text}
            </span>
          </div>
        ))}

        {placed && (
          <>
            <div
              className="absolute -top-9 -translate-x-1/2 rounded-full bg-blue-600 px-2.5 py-1 text-xs font-bold text-white"
              style={{ left: `${pct(value)}%` }}
            >
              {value}
            </div>
            <div
              className="absolute top-1/2 size-6 -translate-x-1/2 -translate-y-1/2 rounded-full border-4 border-[#141412] bg-blue-600"
              style={{ left: `${pct(value)}%` }}
            />
          </>
        )}
      </div>

      {!placed && (
        <p className="pt-10 text-center text-sm text-[#f5f4ef]/40">
          Tap the line to place your answer
        </p>
      )}
    </div>
  );
}
