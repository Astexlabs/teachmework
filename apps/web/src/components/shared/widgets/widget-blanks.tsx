"use client";

import { LayoutGroup } from "motion/react";
import { useState } from "react";

import { MathText } from "#/components/shared/math-text";
import type { Pair } from "@teachmework/core/lessons/schema";
import { play } from "#/lib/sound";

import { DraggableTile } from "./draggable-tile";

type Segment = { kind: "text"; text: string } | { kind: "blank"; id: string };

const BANK = "bank";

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

  // a pair is (the gap, what fills it) - the order the grader and the model
  // both use. reporting it the other way round fails every right answer.
  const filling = (blankId: string) =>
    pairs.find((p) => p.left === blankId)?.right ?? null;
  const seatOf = (tokenId: string) =>
    pairs.find((p) => p.right === tokenId)?.left ?? null;
  const labelOf = (tokenId: string) =>
    bank.find((b) => b.id === tokenId)?.label ?? tokenId;

  /**
   * A tile is one thing, so it sits in one place. Landing on an occupied blank
   * swaps when the tile came from another blank - the two trade seats - and
   * sends the sitting tile home when it came from the bank.
   */
  const move = (tokenId: string, to: string | null) => {
    setHeld(null);
    if (!to) return;
    play(to === BANK ? "tap" : "drop");

    const from = seatOf(tokenId);
    const sitting = to === BANK ? null : filling(to);
    if (sitting === tokenId) return;

    const rest = pairs.filter((p) => p.right !== tokenId && p.left !== to);
    const swapped = sitting && from ? [...rest, { left: from, right: sitting }] : rest;
    onChange(to === BANK ? swapped : [...swapped, { left: to, right: tokenId }]);
  };

  const tap = (tokenId: string) => {
    if (locked) return;
    if (seatOf(tokenId)) return move(tokenId, BANK);
    setHeld(held === tokenId ? null : tokenId);
  };

  const tapBlank = (blankId: string) => {
    if (locked) return;
    const sitting = filling(blankId);
    if (held) return move(held, blankId);
    if (sitting) move(sitting, BANK);
  };

  const loose = bank.filter((b) => !seatOf(b.id));
  const tile = "rounded-xl border-2 border-b-4 px-3 py-2 font-bold";

  return (
    <LayoutGroup>
      <div className="flex w-full flex-col gap-6">
        <div className="flex flex-col items-center gap-4 rounded-3xl border-2 border-white/10 px-4 py-6">
          {rows.map((row, ri) => (
            <div key={ri} className="flex flex-wrap items-center justify-center gap-1 text-xl">
              {row.map((seg, si) => {
                if (seg.kind === "text") return <MathText key={si}>{seg.text}</MathText>;

                const sitting = filling(seg.id);
                return (
                  <div
                    key={si}
                    data-slot={seg.id}
                    onClick={() => tapBlank(seg.id)}
                    className={`mx-1 grid max-w-full rounded-xl border-2 border-dashed transition-colors ${
                      sitting
                        ? "border-transparent"
                        : held
                          ? "border-blue-400/70 bg-blue-500/5"
                          : "border-white/25"
                    }`}
                  >
                    {/* every tile stacked in the one cell, hidden - the blank
                        ends up as wide as the widest thing that could land in it */}
                    {bank.map((b) => (
                      <span
                        key={b.id}
                        aria-hidden
                        className={`invisible col-start-1 row-start-1 ${tile}`}
                      >
                        <MathText>{b.label}</MathText>
                      </span>
                    ))}
                    <span className="col-start-1 row-start-1 flex items-center justify-center">
                      {sitting && (
                        <DraggableTile
                          id={sitting}
                          label={labelOf(sitting)}
                          armed={false}
                          locked={locked}
                          onDropAt={(to) => move(sitting, to)}
                          onTap={() => tap(sitting)}
                          className={`${tile} border-blue-500 border-b-blue-600 bg-blue-500/25 text-base text-white`}
                        />
                      )}
                    </span>
                  </div>
                );
              })}
            </div>
          ))}
        </div>

        {/* the bank is a drop target too, so a tile can always come home */}
        <div
          data-slot={BANK}
          className="flex min-h-20 flex-wrap content-center justify-center gap-2 rounded-3xl bg-white/5 p-3"
        >
          {loose.map((b) => (
            <DraggableTile
              key={b.id}
              id={b.id}
              label={b.label}
              armed={held === b.id}
              locked={locked}
              onDropAt={(to) => move(b.id, to)}
              onTap={() => tap(b.id)}
              className={`${tile} ${
                held === b.id
                  ? "border-blue-500 border-b-blue-600 bg-blue-500/25 text-white"
                  : "border-white/15 border-b-white/25 bg-[#141412] text-[#f5f4ef]/85"
              }`}
            />
          ))}
        </div>
      </div>
    </LayoutGroup>
  );
}
