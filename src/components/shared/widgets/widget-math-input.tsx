"use client";

import { MathText } from "#/components/shared/math-text";
import { parseExpr } from "#/lib/lessons/expr";

const DEFAULT_KEYS = ["x", "(", ")", "/", "^", "sqrt(", "pi"];

const asLatex = (src: string) =>
  src
    .replace(/sqrt\(/g, "\\sqrt(")
    .replace(/pi/g, "\\pi ")
    .replace(/\*/g, "\\cdot ");

export function WidgetMathInput({
  placeholder,
  keys,
  text,
  locked,
  onChange,
}: {
  placeholder?: string;
  keys?: string[];
  text: string;
  locked: boolean;
  onChange: (next: string) => void;
}) {
  const parsed = text.trim() ? parseExpr(text) : null;

  return (
    <div className="flex w-full flex-col items-center gap-4">
      <input
        type="text"
        inputMode="text"
        autoCapitalize="off"
        autoCorrect="off"
        spellCheck={false}
        disabled={locked}
        placeholder={placeholder ?? "Your answer"}
        value={text}
        onChange={(e) => onChange(e.target.value)}
        className="w-full max-w-xs rounded-3xl border-2 border-b-4 border-white/10 bg-white/5 px-5 py-4 text-center text-xl font-bold text-[#f5f4ef] outline-none focus:border-blue-500 disabled:text-[#f5f4ef]/60"
      />

      <div className="flex min-h-8 items-center justify-center text-lg text-[#f5f4ef]/60">
        {text.trim() ? (
          parsed ? (
            <MathText>{`$${asLatex(text)}$`}</MathText>
          ) : (
            <span className="text-sm text-amber-400/80">
              can&apos;t read that yet
            </span>
          )
        ) : null}
      </div>

      {!locked && (
        <div className="flex flex-wrap justify-center gap-2">
          {(keys ?? DEFAULT_KEYS).map((k) => (
            <button
              key={k}
              type="button"
              onClick={() => onChange(text + k)}
              className="min-w-11 rounded-xl border-2 border-b-4 border-white/15 bg-white/5 px-3 py-2 font-bold text-[#f5f4ef]/85"
            >
              {k === "sqrt(" ? "√(" : k === "pi" ? "π" : k}
            </button>
          ))}
          <button
            type="button"
            onClick={() => onChange(text.slice(0, -1))}
            className="min-w-11 rounded-xl border-2 border-b-4 border-white/15 bg-white/5 px-3 py-2 font-bold text-[#f5f4ef]/85"
          >
            ⌫
          </button>
        </div>
      )}
    </div>
  );
}
