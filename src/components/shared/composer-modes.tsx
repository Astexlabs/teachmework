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
    label: "Lesson",
    placeholder: "What should the lesson cover?",
  },
  test: {
    icon: Note01Icon,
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

  return (
    <div className="flex min-w-0 items-center gap-1">
      {KINDS.map((k) => (
        <button
          key={k}
          type="button"
          onClick={() => onPick(k)}
          className="flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1.5 text-sm font-medium text-[#f5f4ef]/45 transition-colors hover:bg-white/5 hover:text-[#f5f4ef]"
        >
          <HugeiconsIcon icon={MODES[k].icon} size={16} strokeWidth={2} />
          {MODES[k].label}
        </button>
      ))}
    </div>
  );
}
