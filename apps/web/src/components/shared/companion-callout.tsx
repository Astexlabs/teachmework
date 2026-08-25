"use client";

import { MathText } from "#/components/shared/math-text";
import { previewText, stripStrayJson } from "@teachmework/core/lessons/rich-text";

/**
 * The companion speaking up before it's been asked - a nudge on a slow slide, or
 * whatever it said last if the sheet was closed before it was read. Sits above
 * the orb with a tail pointing back down at it.
 */
export function CompanionCallout({
  text,
  unread,
  onOpen,
  onDismiss,
}: {
  text: string;
  unread: boolean;
  onOpen: () => void;
  onDismiss: () => void;
}) {
  return (
    <div className="mb-3 flex max-w-[19rem] items-start gap-1 duration-300 animate-in fade-in slide-in-from-bottom-2">
      <button
        type="button"
        onClick={onOpen}
        className="relative rounded-2xl rounded-bl-md bg-[#2a2926] px-4 py-2.5 text-left text-[#f5f4ef]"
      >
        {unread && (
          <span className="absolute -top-1 -right-1 size-2.5 rounded-full bg-primary" />
        )}
        <MathText className="text-sm leading-snug">{stripStrayJson(previewText(text))}</MathText>
        <span
          className="absolute -bottom-1.5 left-4 size-3 rotate-45 bg-[#2a2926]"
          aria-hidden
        />
      </button>
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Dismiss"
        className="rounded-full p-1.5 text-[#f5f4ef]/35"
      >
        <svg viewBox="0 0 12 12" className="size-3" aria-hidden>
          <path
            d="M1 1l10 10M11 1L1 11"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
      </button>
    </div>
  );
}
