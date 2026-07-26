"use client";

export function WidgetNumeric({
  unit,
  placeholder,
  value,
  locked,
  onChange,
}: {
  unit?: string;
  placeholder?: string;
  value: number;
  locked: boolean;
  onChange: (next: number) => void;
}) {
  return (
    <div className="flex w-full items-center justify-center gap-3">
      <input
        type="number"
        inputMode="decimal"
        disabled={locked}
        placeholder={placeholder ?? "Your answer"}
        value={Number.isFinite(value) ? value : ""}
        onChange={(e) =>
          onChange(e.target.value === "" ? Number.NaN : Number(e.target.value))
        }
        className="w-40 rounded-3xl border-2 border-b-4 border-white/10 bg-white/5 px-5 py-4 text-center text-xl font-bold text-[#f5f4ef] outline-none focus:border-blue-500 disabled:text-[#f5f4ef]/60"
      />
      {unit && (
        <span className="text-lg font-semibold text-[#f5f4ef]/50">{unit}</span>
      )}
    </div>
  );
}
