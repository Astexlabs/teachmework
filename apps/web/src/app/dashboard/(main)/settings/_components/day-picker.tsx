"use client";

const DAYS = ["S", "M", "T", "W", "T", "F", "S"];
const NAMES = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

export function DayPicker({
  days,
  onChange,
}: {
  days: number[];
  onChange: (next: number[]) => void;
}) {
  const flip = (d: number) =>
    onChange(days.includes(d) ? days.filter((x) => x !== d) : [...days, d].sort());

  return (
    <div className="flex justify-between gap-1.5">
      {DAYS.map((letter, d) => {
        const on = days.includes(d);
        return (
          <button
            key={NAMES[d]}
            type="button"
            aria-label={NAMES[d]}
            aria-pressed={on}
            onClick={() => flip(d)}
            className={`size-11 flex-1 rounded-full text-sm font-bold transition-colors ${
              on ? "bg-[#a3e635] text-[#141412]" : "bg-white/5 text-[#f5f4ef]/50 hover:bg-white/10"
            }`}
          >
            {letter}
          </button>
        );
      })}
    </div>
  );
}
