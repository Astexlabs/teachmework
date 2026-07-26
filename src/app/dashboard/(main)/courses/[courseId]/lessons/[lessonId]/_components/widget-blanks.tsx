"use client";

import { useState } from "react";

import { MathText } from "#/components/shared/math-text";
import { useTokenDrag } from "#/hooks/use-token-drag";
import type { Pair } from "#/lib/lessons/schema";

type Segment = { kind: "text"; text: string } | { kind: "blank"; id: string };

export function WidgetBlanks({
  rows,
  bank,
  pairs,
  locked,
  onChange,
}: {
  rows: Segment[][];
  bank: { id: string; label: string }[];
  pairs: Pair[];
  locked: boolean;
  onChange: (next: Pair[]) => void;
}) {
  const [held, setHeld] = useState<string | null>(null);

  const filling = (blankId: string) =>
    pairs.find((p) => p.right === blankId)?.left ?? null;
  const labelOf = (tokenId: string) =>
    bank.find((b) => b.id === tokenId)?.label ?? tokenId;

  // tokens are not consumed here - the same tile can fill several blanks
  const fill = (tokenId: string, blankId: string | null) => {
    setHeld(null);
    if (!blankId) return;
    onChange([
      ...pairs.filter((p) => p.right !== blankId),
      { left: tokenId, right: blankId },
    ]);
  };

  const { drag, handlers } = useTokenDrag({
    onDrop: fill,
    onTap: (id) => setHeld(held === id ? null : id),
  });

  const tapBlank = (blankId: string) => {
    if (locked) return;
    if (filling(blankId)) {
      return onChange(pairs.filter((p) => p.right !== blankId));
    }
    if (held) fill(held, blankId);
  };

  return (
    <div className="flex w-full flex-col gap-6">
      <div className="flex flex-col items-center gap-4 rounded-3xl border-2 border-white/10 px-4 py-6">
        {rows.map((row, ri) => (
          <div key={ri} className="flex items-center gap-1 text-xl">
            {row.map((seg, si) =>
              seg.kind === "text" ? (
                <MathText key={si}>{seg.text}</MathText>
              ) : (
                <button
                  key={si}
                  type="button"
                  data-slot={seg.id}
                  disabled={locked}
                  onClick={() => tapBlank(seg.id)}
                  className={`mx-1 min-w-12 rounded-lg border-2 px-2 py-1 text-base font-bold transition-colors ${
                    filling(seg.id)
                      ? "border-solid border-blue-500 bg-blue-500/20 text-white"
                      : drag || held
                        ? "border-dashed border-blue-400/70 bg-blue-500/5 text-blue-300"
                        : "border-dashed border-white/25 text-transparent"
                  }`}
                >
                  {filling(seg.id) ? (
                    <MathText>{labelOf(filling(seg.id) as string)}</MathText>
                  ) : (
                    "?"
                  )}
                </button>
              ),
            )}
          </div>
        ))}
      </div>

      <div className="flex flex-wrap justify-center gap-2 rounded-3xl bg-white/5 p-3">
        {bank.map((b) => (
          <button
            key={b.id}
            type="button"
            disabled={locked}
            {...handlers(b.id, !locked)}
            className={`min-w-12 rounded-xl border-2 border-b-4 px-3 py-2 font-bold transition-colors ${
              drag?.id === b.id
                ? "border-white/15 bg-[#141412] opacity-30"
                : held === b.id
                  ? "border-blue-500 bg-blue-500/20 text-white"
                  : "border-white/15 bg-[#141412] text-[#f5f4ef]/85"
            }`}
          >
            <MathText>{b.label}</MathText>
          </button>
        ))}
      </div>

      {drag && (
        <div
          className="pointer-events-none fixed z-50 -translate-x-1/2 -translate-y-1/2 rounded-xl border-2 border-blue-500 bg-[#1c1c1a] px-3 py-2 font-bold text-white"
          style={{ left: drag.x, top: drag.y }}
        >
          <MathText>{labelOf(drag.id)}</MathText>
        </div>
      )}
    </div>
  );
}
