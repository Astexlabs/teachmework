"use client";

import { useRef } from "react";

import { MathText } from "#/components/shared/math-text";
import { parseExpr } from "@teachmework/core/lessons/expr";
import { applyKey, exprToLatex } from "@teachmework/core/lessons/math-input";

// Our own expression syntax, not latex - parseExpr and exprEquiv grade this, so
// what the keys write has to stay readable to them.
const DEFAULT_KEYS = ["x", "(", ")", "/", "^", "sqrt($1)", "pi"];

const LABELS: Record<string, string> = { "sqrt($1)": "√", pi: "π" };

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
  const box = useRef<HTMLInputElement>(null);
  const parsed = text.trim() ? parseExpr(text) : null;

  const press = (tpl: string) => {
    const field = box.current;
    const at = field?.selectionStart ?? text.length;
    const to = field?.selectionEnd ?? text.length;

    const { value, caret } = applyKey(text, at, to, tpl);
    onChange(value);
    requestAnimationFrame(() => {
      field?.focus();
      field?.setSelectionRange(caret, caret);
    });
  };

  return (
    <div className="flex w-full flex-col items-center gap-4 border">
      <input
        ref={box}
        type="text"
        inputMode="text"
        autoCapitalize="off"
        autoCorrect="off"
        spellCheck={false}
        disabled={locked}
        placeholder={placeholder ?? "Your answer"}
        value={text}
        onChange={(e) => onChange(e.target.value)}
        className="w-100 max-w-sm flex-1 rounded-3xl border-2 border-b-4 border-white/10 bg-white/5 px-5 py-4 text-center text-xl font-bold text-[#f5f4ef] outline-none focus:border-blue-500 disabled:text-[#f5f4ef]/60"
      />

      <div className="flex min-h-8 items-center justify-center text-lg text-[#f5f4ef]/60">
        {text.trim() ? (
          parsed ? (
            <MathText>{`$${exprToLatex(text)}$`}</MathText>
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
              onPointerDown={(e) => {
                e.preventDefault();
                press(k);
              }}
              className="min-w-11 rounded-xl border-2 border-b-4 border-white/15 bg-white/5 px-3 py-2 font-bold text-[#f5f4ef]/85"
            >
              {LABELS[k] ?? k.replace("$1", "")}
            </button>
          ))}
          <button
            type="button"
            onPointerDown={(e) => {
              e.preventDefault();
              onChange(text.slice(0, -1));
            }}
            className="min-w-11 rounded-xl border-2 border-b-4 border-white/15 bg-white/5 px-3 py-2 font-bold text-[#f5f4ef]/85"
          >
            ⌫
          </button>
        </div>
      )}
    </div>
  );
}
