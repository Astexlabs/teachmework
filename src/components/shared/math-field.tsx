"use client";

import { useEffect, useRef, useState } from "react";

import { InputGroup, InputGroupAddon } from "#/components/ui/input-group";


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
  children,
}: {
  value: string;
  onChange: (latex: string) => void;
  onSubmit: () => void;
  children: React.ReactNode;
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
      // plain css is safe before mounting; anything that touches the mathfield
      // itself is not, so it all waits until after the append below
      el.style.width = "100%";
      el.style.fontSize = "1rem";
      el.style.setProperty("--caret-color", "currentColor");
      el.style.setProperty("--selection-background-color", "rgba(163,230,53,0.25)");

      host.current.append(el);
      field = el;

      el.value = latest.current.value;
      // its keypad is the whole point here, so never fall back to the device one
      el.mathVirtualKeyboardPolicy = "manual";

      // the menu and keyboard toggles live in the shadow root, which only exists
      // once mounted. the keypad is always on screen, so a toggle for it is noise
      el.menuItems = [];
      const skin = document.createElement("style");
      // only the toggles. sizing the internals was a guess that could collapse
      // the field to nothing, which looks identical to it not rendering
      skin.textContent = `
        .ML__virtual-keyboard-toggle, .ML__menu-toggle { display: none !important; }
      `;
      el.shadowRoot?.append(skin);

      el.addEventListener("input", () => latest.current.onChange(el.value));
      el.addEventListener("keydown", (e) => {
        if (e.key === "Enter") {
          e.preventDefault();
          latest.current.onSubmit();
        }
      });

      if (keypad.current) {
        // its own layouts and its own styling. hand-rolled layouts and
        // overridden css vars were both guesses that rendered nothing, so start
        // from what the library ships and theme it once it's visibly working.
        keyboard.container = keypad.current;
        keyboard.layouts = ["numeric", "symbols", "greek", "alphabetic"];
        keyboard.show({ animate: false });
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
      {/* the same shell the text composer uses, so swapping between them doesn't
          move anything on screen */}
      <InputGroup className="mx-auto max-w-sm">
        <div
          ref={host}
          data-slot="input-group-control"
          className="flex min-h-11 flex-1 items-center px-3 py-2.5"
        >
          {loading && (
            <span className="text-muted-foreground">loading maths…</span>
          )}
        </div>
        <InputGroupAddon align="inline-end" className="self-end pb-1.5">
          {children}
        </InputGroupAddon>
      </InputGroup>

      {/* fixed, so the keypad overlays the sheet instead of growing it, and
          mathlive gets a positioned box with a real height to draw into */}
      <div
        ref={keypad}
        className="fixed inset-x-0 bottom-0 z-[70] h-64"
      />
    </div>
  );
}
