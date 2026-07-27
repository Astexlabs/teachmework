"use client";

import { useEffect, useRef, useState } from "react";

import { MATH_LAYOUTS } from "#/lib/lessons/math-layouts";

/**
 * MathLive's <math-field> with its keypad docked underneath, the shape both
 * Wolfram and Microsoft use: what you're building rendered on top, templates to
 * build it with below.
 *
 * Built imperatively because it's a custom element - creating it in an effect
 * keeps it out of the server render and saves declaring it on
 * JSX.IntrinsicElements. The library is heavy, so it loads only when opened.
 */
export function MathField({
  value,
  onChange,
  onSubmit,
}: {
  value: string;
  onChange: (latex: string) => void;
  onSubmit: () => void;
}) {
  const host = useRef<HTMLDivElement>(null);
  const keypad = useRef<HTMLDivElement>(null);
  const [loading, setLoading] = useState(true);

  // callbacks change every render; the effect must not tear the field down
  const latest = useRef({ onChange, onSubmit, value });
  useEffect(() => {
    latest.current = { onChange, onSubmit, value };
  });

  useEffect(() => {
    let field: HTMLElement | null = null;
    let dead = false;

    void (async () => {
      const { MathfieldElement } = await import("mathlive");
      // it lives on window, not on the module
      const keyboard = window.mathVirtualKeyboard;
      if (dead || !host.current) return;

      // self-hosted, so no cdn round trip and it works offline
      MathfieldElement.fontsDirectory = "/mathlive-fonts";

      const el = new MathfieldElement();
      el.value = latest.current.value;
      // its keyboard is the whole point here, so never fall back to the device one
      el.mathVirtualKeyboardPolicy = "manual";
      el.style.width = "100%";
      el.style.fontSize = "1.35rem";
      el.style.setProperty("--caret-color", "currentColor");
      el.style.setProperty("--selection-background-color", "rgba(163,230,53,0.25)");

      el.addEventListener("input", () => latest.current.onChange(el.value));
      el.addEventListener("keydown", (e) => {
        if (e.key === "Enter") {
          e.preventDefault();
          latest.current.onSubmit();
        }
      });

      host.current.append(el);
      field = el;

      if (keypad.current) {
        keyboard.container = keypad.current;
        keyboard.layouts = MATH_LAYOUTS;
        keyboard.visible = true;
      }

      setLoading(false);
      el.focus();
    })();

    return () => {
      dead = true;
      field?.remove();
      const keyboard = window.mathVirtualKeyboard;
      if (keyboard) {
        keyboard.visible = false;
        keyboard.container = null;
      }
    };
  }, []);

  return (
    <div className="flex flex-col gap-2">
      <div className="rounded-2xl bg-white/8 px-3 py-3 text-foreground ring-1 ring-primary/40">
        <div ref={host} />
        {loading && (
          <p className="text-sm text-muted-foreground">loading maths…</p>
        )}
      </div>

      {/* mathlive draws its keypad in here rather than pinned to the viewport */}
      <div
        ref={keypad}
        className="[--keyboard-background:transparent] [--keyboard-zindex:60] overflow-hidden rounded-2xl"
      />
    </div>
  );
}
