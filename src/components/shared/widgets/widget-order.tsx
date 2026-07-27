"use client";

import { ArrowDown01Icon, ArrowUp01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";

import { MathText } from "#/components/shared/math-text";
import { useTokenDrag } from "#/hooks/use-token-drag";

export function WidgetOrder({
  items,
  sequence,
  locked,
  onChange,
}: {
  items: { id: string; label: string }[];
  sequence: string[];
  locked: boolean;
  onChange: (next: string[]) => void;
}) {
  const labels = new Map(items.map((i) => [i.id, i.label]));

  const move = (from: number, to: number) => {
    if (locked || to < 0 || to >= sequence.length) return;
    const next = [...sequence];
    [next[from], next[to]] = [next[to], next[from]];
    onChange(next);
  };

  // dropping onto a row lifts the dragged item out and re-inserts it there,
  // which reads better than swapping the two
  const dropOn = (draggedId: string, targetId: string | null) => {
    if (!targetId || targetId === draggedId) return;
    const rest = sequence.filter((id) => id !== draggedId);
    const at = rest.indexOf(targetId);
    if (at < 0) return;
    const before = sequence.indexOf(draggedId) > sequence.indexOf(targetId);
    rest.splice(before ? at : at + 1, 0, draggedId);
    onChange(rest);
  };

  const { drag, handlers } = useTokenDrag({ onDrop: dropOn });

  return (
    <div className="flex w-full flex-col gap-3">
      {sequence.map((id, i) => (
        <div
          key={id}
          data-slot={id}
          {...handlers(id, !locked)}
          className={`flex items-center gap-3 rounded-3xl border-2 border-b-4 px-5 py-3 transition-colors ${
            drag?.id === id
              ? "border-blue-500/40 bg-white/5 opacity-30"
              : drag
                ? "border-blue-500/40 bg-white/5"
                : "border-white/10 bg-white/5"
          }`}
        >
          <span className="w-6 shrink-0 font-bold text-[#f5f4ef]/30">
            {i + 1}
          </span>
          <span className="flex-1 font-semibold">
            <MathText>{labels.get(id) ?? id}</MathText>
          </span>
          <button
            type="button"
            disabled={locked || i === 0}
            onPointerDown={(e) => e.stopPropagation()}
            onClick={() => move(i, i - 1)}
            aria-label="Move up"
            className="flex size-8 items-center justify-center rounded-full text-[#f5f4ef]/60 disabled:opacity-20 hover:bg-white/10"
          >
            <HugeiconsIcon icon={ArrowUp01Icon} size={18} strokeWidth={2.4} />
          </button>
          <button
            type="button"
            disabled={locked || i === sequence.length - 1}
            onPointerDown={(e) => e.stopPropagation()}
            onClick={() => move(i, i + 1)}
            aria-label="Move down"
            className="flex size-8 items-center justify-center rounded-full text-[#f5f4ef]/60 disabled:opacity-20 hover:bg-white/10"
          >
            <HugeiconsIcon icon={ArrowDown01Icon} size={18} strokeWidth={2.4} />
          </button>
        </div>
      ))}

      {drag && (
        <div
          className="pointer-events-none fixed z-50 -translate-x-1/2 -translate-y-1/2 rounded-3xl border-2 border-blue-500 bg-[#1c1c1a] px-5 py-3 font-semibold text-white"
          style={{ left: drag.x, top: drag.y }}
        >
          <MathText>{labels.get(drag.id) ?? drag.id}</MathText>
        </div>
      )}
    </div>
  );
}
