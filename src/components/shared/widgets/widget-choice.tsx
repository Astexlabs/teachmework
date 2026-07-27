"use client";

import { MathText } from "#/components/shared/math-text";
import { play } from "#/lib/sound";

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
    play("select");
    if (!multi) return onChange([id]);
    onChange(
      selected.includes(id)
        ? selected.filter((s) => s !== id)
        : [...selected, id],
    );
  };

  return (
    <div className="flex w-full flex-col gap-3 max-w-lg">
      {options.map((o) => {
        const on = selected.includes(o.id);
        return (
          <button
            key={o.id}
            type="button"
            disabled={locked}
            onClick={() => {
              pick(o.id);
            }}
            aria-pressed={on}
            className={`w-full rounded-3xl border-2 border-b-4 px-5 py-4 text-left font-semibold flex items-center justify-start gap-4 transition-all duration-200 ease-in-out ${
              on
                ? "border-blue-500 bg-blue-500/15 text-white"
                : `border-white/10 bg-white/5 text-[#f5f4ef]/80 ${locked ? "opacity-30" : ""}`
            } ${locked ? "cursor-not-allowed" : "cursor-pointer active:scale-[0.99]"}`}
          >
            <div
              className={`${on ? "border-blue-500 bg-blue-500/20 border-4 size-2" : ""} size-6 rounded-2xl border-2 transition-all duration-100 ease-in-out`}
            />

            <MathText>{o.label}</MathText>
          </button>
        );
      })}
    </div>
  );
}
