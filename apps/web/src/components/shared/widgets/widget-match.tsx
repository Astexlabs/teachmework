"use client";

import { MathText } from "#/components/shared/math-text";

import { useEffect, useRef, useState } from "react";

import type { Pair } from "@teachmework/core/lessons/schema";
import { shuffled } from "@teachmework/core/lessons/shuffle";
import { play } from "#/lib/sound";

// pair index doubles as the colour slot, so a matched row reads as one unit -
// the button wants classes, the line wants the raw colour
const TONES = [
  { box: "border-blue-500 bg-blue-500/15", ink: "#3b82f6" },
  { box: "border-fuchsia-400 bg-fuchsia-400/15", ink: "#e879f9" },
  { box: "border-amber-300 bg-amber-300/15", ink: "#fcd34d" },
];

type Line = { x1: number; y1: number; x2: number; y2: number; ink: string };

export function WidgetMatch({
  lefts,
  rights,
  pairs,
  locked,
  onChange,
}: {
  lefts: { id: string; label: string }[];
  rights: { id: string; label: string }[];
  pairs: Pair[];
  locked: boolean;
  onChange: (next: Pair[]) => void;
}) {
  const [pendingLeft, setPendingLeft] = useState<string | null>(null);
  const [lines, setLines] = useState<Line[]>([]);

  const wrap = useRef<HTMLDivElement>(null);
  const nodes = useRef(new Map<string, HTMLButtonElement>());
  const hold = (key: string) => (el: HTMLButtonElement | null) => {
    if (el) nodes.current.set(key, el);
    else nodes.current.delete(key);
  };

  const partnerOf = (left: string) =>
    pairs.find((p) => p.left === left)?.right ?? null;
  const takenRight = (right: string) => pairs.some((p) => p.right === right);
  const slotOf = (left: string) => pairs.findIndex((p) => p.left === left);

  const tapLeft = (id: string) => {
    if (locked) return;
    play("tap");
    if (partnerOf(id)) return onChange(pairs.filter((p) => p.left !== id));
    setPendingLeft(pendingLeft === id ? null : id);
  };

  const tapRight = (id: string) => {
    if (locked) return;
    play("select");
    if (takenRight(id)) return onChange(pairs.filter((p) => p.right !== id));
    if (!pendingLeft) return;
    onChange([...pairs, { left: pendingLeft, right: id }]);
    setPendingLeft(null);
  };

  // measured off the real buttons rather than worked out from row index, so the
  // lines still land right when a label wraps and the rows stop lining up
  useEffect(() => {
    const box = wrap.current;
    if (!box) return;

    const measure = () => {
      const edge = box.getBoundingClientRect();
      setLines(
        pairs.flatMap((p, i) => {
          const a = nodes.current.get(`l:${p.left}`);
          const b = nodes.current.get(`r:${p.right}`);
          if (!a || !b) return [];

          const ra = a.getBoundingClientRect();
          const rb = b.getBoundingClientRect();
          return [
            {
              x1: ra.right - edge.left,
              y1: ra.top + ra.height / 2 - edge.top,
              x2: rb.left - edge.left,
              y2: rb.top + rb.height / 2 - edge.top,
              ink: TONES[i % TONES.length].ink,
            },
          ];
        }),
      );
    };

    const frame = requestAnimationFrame(measure);
    const ro = new ResizeObserver(measure);
    ro.observe(box);
    return () => {
      cancelAnimationFrame(frame);
      ro.disconnect();
    };
  }, [pairs]);

  // models keep emitting the rights already sat opposite their answer, which
  // makes the whole thing solvable by reading across. seeded off the ids so it
  // shuffles once per question, not once per render.
  const shown = shuffled(rights, rights.map((r) => r.id).join("|"));

  // one side is live at a time: pick a left, then the rights are what's askable
  const picking = pendingLeft !== null;
  const base = "rounded-3xl border-2 border-b-4 px-2 py-3.5 font-semibold transition-all";
  const idle = "border-white/10 bg-white/5 text-[#f5f4ef]/45";
  const ready = "border-white/40 bg-white/[0.09] text-[#f5f4ef]";

  return (
    <div ref={wrap} className="relative grid w-full grid-cols-2 gap-5">
      <svg className="pointer-events-none absolute inset-0 z-10 size-full overflow-visible">
        {lines.map((l, i) => {
          const mid = (l.x1 + l.x2) / 2;
          return (
            <g key={i} stroke={l.ink} fill={l.ink}>
              <path
                d={`M${l.x1},${l.y1} C${mid},${l.y1} ${mid},${l.y2} ${l.x2},${l.y2}`}
                strokeWidth={2.5}
                strokeLinecap="round"
                fill="none"
              />
              <circle cx={l.x1} cy={l.y1} r={3.5} />
              <circle cx={l.x2} cy={l.y2} r={3.5} />
            </g>
          );
        })}
      </svg>

      <div className="flex flex-col gap-3">
        {lefts.map((l) => {
          const slot = slotOf(l.id);
          return (
            <button
              key={l.id}
              ref={hold(`l:${l.id}`)}
              type="button"
              disabled={locked}
              onClick={() => tapLeft(l.id)}
              className={`${base} ${
                slot >= 0
                  ? TONES[slot % TONES.length].box
                  : pendingLeft === l.id
                    ? "scale-[1.02] border-white/70 bg-white/15 text-[#f5f4ef]"
                    : picking
                      ? idle
                      : ready
              }`}
            >
              <MathText>{l.label}</MathText>
            </button>
          );
        })}
      </div>

      <div className="flex flex-col gap-3">
        {shown.map((r) => {
          const slot = pairs.findIndex((p) => p.right === r.id);
          return (
            <button
              key={r.id}
              ref={hold(`r:${r.id}`)}
              type="button"
              disabled={locked}
              onClick={() => tapRight(r.id)}
              className={`${base} ${
                slot >= 0 ? TONES[slot % TONES.length].box : picking ? ready : idle
              }`}
            >
              <MathText>{r.label}</MathText>
            </button>
          );
        })}
      </div>
    </div>
  );
}
