"use client";

import { RotateClockwiseIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";

import type { Cell } from "@teachmework/core/lessons/schema";

export function WidgetPartition({
  cells,
  selected,
  locked,
  onChange,
}: {
  cells: Cell[];
  selected: string[];
  locked: boolean;
  onChange: (next: string[]) => void;
}) {
  const toggle = (id: string) => {
    if (locked) return;
    onChange(
      selected.includes(id)
        ? selected.filter((s) => s !== id)
        : [...selected, id],
    );
  };

  return (
    <div className="flex w-full max-w-[260px] flex-col gap-3">
      <div className="relative aspect-square w-full overflow-hidden rounded-sm border-2 border-[#f5f4ef]">
        {cells.map((c) => (
          <button
            key={c.id}
            type="button"
            disabled={locked}
            onClick={() => toggle(c.id)}
            aria-pressed={selected.includes(c.id)}
            className={`absolute border border-[#f5f4ef] transition-colors duration-150 ${
              selected.includes(c.id) ? "bg-blue-600" : "bg-white/10"
            } ${locked ? "cursor-default" : "cursor-pointer"}`}
            style={{
              left: `${c.x * 100}%`,
              top: `${c.y * 100}%`,
              width: `${c.w * 100}%`,
              height: `${c.h * 100}%`,
            }}
          />
        ))}
      </div>

      {!locked && selected.length > 0 && (
        <button
          type="button"
          onClick={() => onChange([])}
          className="flex items-center gap-2 self-end text-sm font-semibold text-[#f5f4ef]/50 hover:text-[#f5f4ef]/80"
        >
          <HugeiconsIcon icon={RotateClockwiseIcon} size={18} />
          Start over
        </button>
      )}
    </div>
  );
}
