"use client";

import {
  BookOpen01Icon,
  Cancel01Icon,
  Note01Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";

export type AskMode = "chat" | "lesson" | "test";

export const MODES = {
  lesson: {
    icon: BookOpen01Icon,
    // what it says as an opener, and what the pill says once it's on
    open: "Generate a lesson",
    label: "Lesson",
    placeholder: "What should the lesson cover?",
  },
  test: {
    icon: Note01Icon,
    open: "Generate practice test",
    label: "Practice test",
    placeholder: "What should the test cover?",
  },
} as const;

const KINDS = ["lesson", "test"] as const;

/**
 * Modes, not buttons that do something on their own: picking one changes what
 * sending means, and whatever they type is still the request.
 */
export function ComposerModes({
  mode,
  onPick,
}: {
  mode: AskMode;
  onPick: (next: AskMode) => void;
}) {
  if (mode !== "chat") {
    const on = MODES[mode];
    return (
      <button
        type="button"
        onClick={() => onPick("chat")}
        aria-label={`Leave ${on.label} mode`}
        className="flex shrink-0 items-center gap-1.5 rounded-full bg-primary/15 py-1.5 pl-3 pr-2.5 text-sm font-semibold text-primary transition-colors hover:bg-primary/25"
      >
        <HugeiconsIcon icon={on.icon} size={15} strokeWidth={2.2} />
        {on.label}
        <HugeiconsIcon icon={Cancel01Icon} size={13} strokeWidth={2.8} />
      </button>
    );
  }

  // nothing picked yet, so they're openers - a list above the box, not
  // something competing with it for the same row
  return (
    <div className="flex flex-col items-start gap-1 pb-3">
      {KINDS.map((k) => (
        <button
          key={k}
          type="button"
          onClick={() => onPick(k)}
          className="flex items-center gap-3 rounded-full py-2 pr-4 text-left text-[#f5f4ef]/55 transition-colors hover:text-[#f5f4ef]"
        >
          <HugeiconsIcon
            icon={MODES[k].icon}
            size={20}
            strokeWidth={1.9}
            className="shrink-0"
          />
          <span className="font-medium">{MODES[k].open}</span>
        </button>
      ))}
    </div>
  );
}
