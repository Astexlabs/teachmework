"use client";

import { useState } from "react";

import { MathText } from "#/components/shared/math-text";
import { useTokenDrag } from "#/hooks/use-token-drag";
import type { Pair } from "#/lib/lessons/schema";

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

  const slotOf = (token: string) =>
    pairs.find((p) => p.left === token)?.right ?? null;
  const tokenIn = (slot: string) =>
    pairs.find((p) => p.right === slot)?.left ?? null;
  const labelFor = (id: string) => tokens.find((t) => t.id === id)?.label ?? id;

  const place = (tokenId: string, slotId: string | null) => {
    setHeld(null);
    if (!slotId) return;
    // a slot holds one token, and a token sits in one slot
    onChange([
      ...pairs.filter((p) => p.left !== tokenId && p.right !== slotId),
      { left: tokenId, right: slotId },
    ]);
  };

  const { drag, handlers } = useTokenDrag({
    onDrop: place,
    onTap: (id) => setHeld(held === id ? null : id),
  });

  const tapSlot = (slotId: string) => {
    if (locked) return;
    const sitting = tokenIn(slotId);
    if (sitting) return onChange(pairs.filter((p) => p.right !== slotId));
    if (held) place(held, slotId);
  };

  const loose = tokens.filter((t) => !slotOf(t.id));

  return (
    <div className="flex w-full flex-col gap-6">
      <div className="flex min-h-14 flex-wrap justify-center gap-2.5">
        {loose.length === 0 ? (
          <p className="self-center text-sm text-[#f5f4ef]/30">
            all placed - tap a slot to take one back
          </p>
        ) : (
          loose.map((t) => (
            <button
              key={t.id}
              type="button"
              disabled={locked}
              {...handlers(t.id, !locked)}
              className={`rounded-2xl border-2 border-b-4 px-4 py-2.5 font-semibold transition-colors ${
                drag?.id === t.id
                  ? "border-white/10 bg-white/5 opacity-30"
                  : held === t.id
                    ? "border-blue-500 bg-blue-500/20 text-white"
                    : "border-white/15 bg-white/5 text-[#f5f4ef]/85"
              }`}
            >
              <MathText>{t.label}</MathText>
            </button>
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
              <button
                type="button"
                data-slot={s.id}
                disabled={locked}
                onClick={() => tapSlot(s.id)}
                className={`min-h-12 w-36 shrink-0 rounded-2xl border-2 border-dashed px-3 py-2.5 text-sm font-semibold transition-colors ${
                  sitting
                    ? "border-solid border-blue-500 bg-blue-500/15 text-white"
                    : drag || held
                      ? "border-blue-500/60 bg-blue-500/5 text-blue-300"
                      : "border-white/15 text-[#f5f4ef]/25"
                }`}
              >
                {sitting ? (
                  <MathText>{labelFor(sitting)}</MathText>
                ) : drag || held ? (
                  "Drop here"
                ) : (
                  "Empty"
                )}
              </button>
            </div>
          );
        })}
      </div>

      {drag && (
        <div
          className="pointer-events-none fixed z-50 -translate-x-1/2 -translate-y-1/2 rounded-2xl border-2 border-blue-500 bg-[#1c1c1a] px-4 py-2.5 font-semibold text-white"
          style={{ left: drag.x, top: drag.y }}
        >
          <MathText>{labelFor(drag.id)}</MathText>
        </div>
      )}
    </div>
  );
}
