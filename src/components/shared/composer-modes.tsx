"use client";

import { BookOpen01Icon, Cancel01Icon, Note01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";

export type AskMode = "chat" | "lesson" | "test";

export const MODES = {
  lesson: {
    icon: BookOpen01Icon,
    label: "Generate a lesson",
    chip: "Lesson",
    placeholder: "What should the lesson cover?",
  },
  test: {
    icon: Note01Icon,
    label: "Generate practice test",
    chip: "Practice test",
    placeholder: "What should the test cover?",
  },
} as const;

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
        aria-label={`Leave ${on.chip} mode`}
        className="flex shrink-0 items-center gap-1.5 rounded-full bg-primary/15 py-1.5 pl-3 pr-2 text-sm font-semibold text-primary transition-colors hover:bg-primary/25"
      >
        <HugeiconsIcon icon={on.icon} size={15} strokeWidth={2.2} />
        {on.chip}
        <HugeiconsIcon icon={Cancel01Icon} size={13} strokeWidth={2.8} />
      </button>
    );
  }

  return (
    <div className="flex flex-col items-start gap-1 pb-3">
      {(["lesson", "test"] as const).map((k) => (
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
          <span className="font-medium">{MODES[k].label}</span>
        </button>
      ))}
    </div>
  );
}
