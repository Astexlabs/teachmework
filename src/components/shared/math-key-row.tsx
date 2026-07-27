"use client";

import { MATH_KEYS } from "#/lib/lessons/math-input";

/**
 * Sits above the composer and feeds it latex. Deliberately a strip rather than a
 * full keyboard: it works alongside whatever keyboard the phone already put up,
 * so words and maths go in without switching modes.
 */
export function MathKeyRow({ onKey }: { onKey: (tpl: string) => void }) {
  return (
    <div
      className="-mx-2 flex gap-1.5 overflow-x-auto p-2 px-4 no-scrollbar"
      role="group"
      aria-label="Maths keys"
    >
      {MATH_KEYS.map((key) => (
        <button
          key={key.tpl}
          type="button"
          // mousedown, so the composer never loses focus and the caret survives
          onPointerDown={(e) => {
            e.preventDefault();
            onKey(key.tpl);
          }}
          aria-label={key.hint}
          title={key.hint}
          className="min-w-11 shrink-0 rounded-xl bg-white/8 px-3 py-2.5 text-base text-foreground active:bg-white/15 border-2 border-b-4"
        >
          {key.label}
        </button>
      ))}
    </div>
  );
}
