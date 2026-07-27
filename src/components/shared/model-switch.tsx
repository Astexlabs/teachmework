"use client";

// temporary - here to eyeball one model against the other, bin it once we pick
export const MODELS = [
  { id: "gemini-2.5-flash", label: "Gemini" },
  { id: "nvidia/nemotron-3-ultra-550b-a55b:free", label: "Nemotron" },
  { id: "accounts/fireworks/models/deepseek-v4-flash", label: "DeepSeek" },
  { id: "accounts/fireworks/models/minimax-m2p7", label: "MiniMax" },
];

export function ModelSwitch({
  value,
  onPick,
  disabled,
}: {
  value: string;
  onPick: (id: string) => void;
  disabled?: boolean;
}) {
  return (
    <div className="mt-3 grid w-full max-w-xs grid-cols-2 gap-1 rounded-2xl bg-black/25 p-1">
      {MODELS.map((m) => (
        <button
          key={m.id}
          type="button"
          onClick={() => onPick(m.id)}
          disabled={disabled}
          className={`rounded-xl py-2 text-xs font-semibold disabled:opacity-40 ${
            value === m.id ? "bg-primary text-[#141412]" : "text-[#f5f4ef]/50"
          }`}
        >
          {m.label}
        </button>
      ))}
    </div>
  );
}
