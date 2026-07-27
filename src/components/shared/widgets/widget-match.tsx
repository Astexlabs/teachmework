"use client";

import { MathText } from "#/components/shared/math-text";

import { useState } from "react";

import type { Pair } from "#/lib/lessons/schema";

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

  const partnerOf = (left: string) =>
    pairs.find((p) => p.left === left)?.right ?? null;
  const takenRight = (right: string) => pairs.some((p) => p.right === right);
  // pair index doubles as the colour slot, so a matched row reads as one unit
  const slotOf = (left: string) => pairs.findIndex((p) => p.left === left);

  const tapLeft = (id: string) => {
    if (locked) return;
    if (partnerOf(id)) return onChange(pairs.filter((p) => p.left !== id));
    setPendingLeft(pendingLeft === id ? null : id);
  };

  const tapRight = (id: string) => {
    if (locked) return;
    if (takenRight(id)) return onChange(pairs.filter((p) => p.right !== id));
    if (!pendingLeft) return;
    onChange([...pairs, { left: pendingLeft, right: id }]);
    setPendingLeft(null);
  };

  const tone = (slot: number) =>
    ["border-blue-500 bg-blue-500/15", "border-fuchsia-400 bg-fuchsia-400/15", "border-amber-300 bg-amber-300/15"][
      slot % 3
    ];

  return (
    <div className="grid w-full grid-cols-2 gap-3">
      <div className="flex flex-col gap-3">
        {lefts.map((l) => {
          const slot = slotOf(l.id);
          return (
            <button
              key={l.id}
              type="button"
              disabled={locked}
              onClick={() => tapLeft(l.id)}
              className={`rounded-3xl border-2 border-b-4 px-4 py-3.5 font-semibold transition-colors ${
                slot >= 0
                  ? tone(slot)
                  : pendingLeft === l.id
                    ? "border-white/40 bg-white/10"
                    : "border-white/10 bg-white/5 text-[#f5f4ef]/80"
              }`}
            >
              <MathText>{l.label}</MathText>
            </button>
          );
        })}
      </div>

      <div className="flex flex-col gap-3">
        {rights.map((r) => {
          const slot = pairs.findIndex((p) => p.right === r.id);
          return (
            <button
              key={r.id}
              type="button"
              disabled={locked}
              onClick={() => tapRight(r.id)}
              className={`rounded-3xl border-2 border-b-4 px-4 py-3.5 font-semibold transition-colors ${
                slot >= 0 ? tone(slot) : "border-white/10 bg-white/5 text-[#f5f4ef]/80"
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
