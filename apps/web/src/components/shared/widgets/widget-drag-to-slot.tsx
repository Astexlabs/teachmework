"use client";

import { LayoutGroup } from "motion/react";
import { useState } from "react";

import { MathText } from "#/components/shared/math-text";
import type { Pair } from "@teachmework/core/lessons/schema";
import { play } from "#/lib/sound";

import { DraggableTile } from "./draggable-tile";

const BANK = "bank";

export function WidgetDragToSlot({
  tokens,
  slots,
  pairs,
  locked,
  onChange,
}: {
  tokens: { id: string; label: string }[];
  slots: { id: string; label: string }[];
  pairs: Pair[];
  locked: boolean;
  onChange: (next: Pair[]) => void;
}) {
  const [held, setHeld] = useState<string | null>(null);

  // a pair is (the slot, what fills it) - the order the grader and the model
  // both use. reporting it the other way round fails every right answer.
  const tokenIn = (slotId: string) =>
    pairs.find((p) => p.left === slotId)?.right ?? null;
  const slotOf = (tokenId: string) =>
    pairs.find((p) => p.right === tokenId)?.left ?? null;
  const labelFor = (id: string) => tokens.find((t) => t.id === id)?.label ?? id;

  // a token is one thing: it sits in one slot, and landing on a taken slot
  // swaps when it came from another one rather than destroying what was there
  const move = (tokenId: string, to: string | null) => {
    setHeld(null);
    if (!to) return;
    play(to === BANK ? "tap" : "drop");

    const from = slotOf(tokenId);
    const sitting = to === BANK ? null : tokenIn(to);
    if (sitting === tokenId) return;

    const rest = pairs.filter((p) => p.right !== tokenId && p.left !== to);
    const swapped = sitting && from ? [...rest, { left: from, right: sitting }] : rest;
    onChange(to === BANK ? swapped : [...swapped, { left: to, right: tokenId }]);
  };

  const tap = (tokenId: string) => {
    if (locked) return;
    if (slotOf(tokenId)) return move(tokenId, BANK);
    setHeld(held === tokenId ? null : tokenId);
  };

  const tapSlot = (slotId: string) => {
    if (locked) return;
    if (held) return move(held, slotId);
    const sitting = tokenIn(slotId);
    if (sitting) move(sitting, BANK);
  };

  const loose = tokens.filter((t) => !slotOf(t.id));
  const tile = "rounded-2xl border-2 border-b-4 px-4 py-2.5 font-semibold";

  return (
    <LayoutGroup>
      <div className="flex w-full flex-col gap-6">
        {/* the bank is a drop target too, so a token can always come home */}
        <div
          data-slot={BANK}
          className="flex min-h-16 flex-wrap content-center justify-center gap-2.5 rounded-3xl bg-white/5 p-3"
        >
          {loose.length === 0 ? (
            <p className="self-center text-sm text-[#f5f4ef]/30">
              all placed - drag one back to take it out
            </p>
          ) : (
            loose.map((t) => (
              <DraggableTile
                key={t.id}
                id={t.id}
                label={t.label}
                armed={held === t.id}
                locked={locked}
                onDropAt={(to) => move(t.id, to)}
                onTap={() => tap(t.id)}
                className={`${tile} ${
                  held === t.id
                    ? "border-blue-500 border-b-blue-600 bg-blue-500/25 text-white"
                    : "border-white/15 border-b-white/25 bg-[#141412] text-[#f5f4ef]/85"
                }`}
              />
            ))
          )}
        </div>

        <div className="flex flex-col gap-3">
          {slots.map((s) => {
            const sitting = tokenIn(s.id);
            return (
              <div key={s.id} className="flex items-center gap-3">
                <span className="flex-1 text-sm font-medium text-[#f5f4ef]/70">
                  <MathText>{s.label}</MathText>
                </span>
                <div
                  data-slot={s.id}
                  onClick={() => tapSlot(s.id)}
                  className={`flex min-h-13 w-36 shrink-0 items-center justify-center rounded-2xl border-2 border-dashed px-3 py-2 text-sm transition-colors ${
                    sitting
                      ? "border-transparent"
                      : held
                        ? "border-blue-500/60 bg-blue-500/5"
                        : "border-white/15"
                  }`}
                >
                  {sitting ? (
                    <DraggableTile
                      id={sitting}
                      label={labelFor(sitting)}
                      armed={false}
                      locked={locked}
                      onDropAt={(to) => move(sitting, to)}
                      onTap={() => tap(sitting)}
                      className={`${tile} border-blue-500 border-b-blue-600 bg-blue-500/25 text-white`}
                    />
                  ) : (
                    <span className="text-[#f5f4ef]/25">
                      {held ? "Drop here" : "Empty"}
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </LayoutGroup>
  );
}
