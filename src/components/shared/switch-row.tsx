"use client";

/** A labelled row that toggles. The whole row is the hit target - it's a phone. */
export function SwitchRow({
  label,
  hint,
  on,
  disabled = false,
  onChange,
}: {
  label: string;
  hint?: string;
  on: boolean;
  disabled?: boolean;
  onChange: (next: boolean) => void;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      disabled={disabled}
      onClick={() => onChange(!on)}
      className="flex w-full items-center gap-4 rounded-2xl px-4 py-4 text-left transition-colors hover:bg-white/5 disabled:opacity-40"
    >
      <span className="flex-1">
        <span className="block font-medium">{label}</span>
        {hint && <span className="mt-0.5 block text-sm text-[#f5f4ef]/50">{hint}</span>}
      </span>

      <span
        className={`flex h-7 w-12 shrink-0 items-center rounded-full p-1 transition-colors ${
          on ? "bg-[#a3e635]" : "bg-white/15"
        }`}
      >
        <span
          className={`size-5 rounded-full bg-[#141412] transition-transform ${
            on ? "translate-x-5" : "translate-x-0"
          }`}
        />
      </span>
    </button>
  );
}
