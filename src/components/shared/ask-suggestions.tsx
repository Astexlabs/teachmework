"use client";

import {
  BookOpen01Icon,
  MessageQuestionIcon,
  Note01Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";

/**
 * Openers, not commands - each one drops a half-written request in the box for
 * them to finish. All three go to the same builder; what differs is the shape
 * of lesson it comes back with.
 */
const OPENERS = [
  {
    icon: MessageQuestionIcon,
    label: "Ask a general question",
    starter: "Explain ",
  },
  {
    icon: BookOpen01Icon,
    label: "Generate a lesson",
    starter: "Teach me ",
  },
  {
    icon: Note01Icon,
    label: "Generate practice tests",
    starter: "Give me practice questions on ",
  },
];

export function AskSuggestions({ onPick }: { onPick: (starter: string) => void }) {
  return (
    <div className="flex flex-col items-start gap-1 pb-3">
      {OPENERS.map((o) => (
        <button
          key={o.label}
          type="button"
          onClick={() => onPick(o.starter)}
          className="flex items-center gap-3 rounded-full py-2 pr-4 text-left text-[#f5f4ef]/55 transition-colors hover:text-[#f5f4ef]"
        >
          <HugeiconsIcon
            icon={o.icon}
            size={20}
            strokeWidth={1.9}
            className="shrink-0"
          />
          <span className="font-medium">{o.label}</span>
        </button>
      ))}
    </div>
  );
}
