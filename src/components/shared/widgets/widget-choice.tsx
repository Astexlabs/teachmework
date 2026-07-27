"use client";

import { MathText } from "#/components/shared/math-text";

export function WidgetChoice({
  options,
  multi,
  selected,
  locked,
  onChange,
}: {
  options: { id: string; label: string }[];
  multi: boolean;
  selected: string[];
  locked: boolean;
  onChange: (next: string[]) => void;
}) {
  const pick = (id: string) => {
    if (locked) return;
    if (!multi) return onChange([id]);
    onChange(
      selected.includes(id)
        ? selected.filter((s) => s !== id)
        : [...selected, id],
    );
  };

  return (
    <div className="flex w-full flex-col gap-3">
      {options.map((o) => {
        const on = selected.includes(o.id);
        return (
          <button
            key={o.id}
            type="button"
            disabled={locked}
            onClick={() => pick(o.id)}
            aria-pressed={on}
            className={`w-full rounded-3xl border-2 border-b-4 px-5 py-4 text-left font-semibold transition-colors ${
              on
                ? "border-blue-500 bg-blue-500/15 text-white"
                : "border-white/10 bg-white/5 text-[#f5f4ef]/80"
            } ${locked ? "cursor-default" : "cursor-pointer"}`}
          >
            <MathText>{o.label}</MathText>
          </button>
        );
      })}
    </div>
  );
}
