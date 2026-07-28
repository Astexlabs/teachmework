"use client";

import {
  ArrowLeft02Icon,
  ArrowRight02Icon,
  Cancel01Icon,
  FlashIcon,
  RefreshIcon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";

import { SoundToggle } from "#/components/shared/sound-toggle";

export function LessonProgressBar({
  onClose,
  onRestart,
  onBack,
  onForward,
  total,
  current,
  xp,
}: {
  onClose: () => void;
  // null when they're at the start anyway, so there's nothing to restart
  onRestart: (() => void) | null;
  // null when that direction is a dead end
  onBack: (() => void) | null;
  onForward: (() => void) | null;
  total: number;
  current: number;
  // null on a paper - there is no score until it is handed in
  xp: number | null;
}) {
  const arrow =
    "flex size-9 shrink-0 items-center justify-center rounded-full text-[#f5f4ef]/60 transition-colors hover:bg-white/5 disabled:opacity-20 disabled:hover:bg-transparent";

  return (
    <div className="sticky top-0 z-30 flex max-w-2xl mx-auto w-full items-center gap-3 bg-[#141412] px-4 py-4">
      <button
        type="button"
        onClick={onClose}
        aria-label="Leave lesson"
        className="flex size-9 shrink-0 items-center justify-center rounded-full text-[#f5f4ef]/60 hover:bg-white/5"
      >
        <HugeiconsIcon icon={Cancel01Icon} size={24} strokeWidth={2.2} />
      </button>

      <button
        type="button"
        onClick={() => onBack?.()}
        disabled={!onBack}
        aria-label="Previous slide"
        className={arrow}
      >
        <HugeiconsIcon icon={ArrowLeft02Icon} size={22} strokeWidth={2.4} />
      </button>

      <div className="flex flex-1 gap-2">
        {Array.from({ length: total }, (_, i) => (
          <div
            key={i}
            className={`h-2.5 flex-1 rounded-full transition-colors duration-300 ${
              i < current ? "bg-primary" : "bg-white/10"
            }`}
          />
        ))}
      </div>

      <button
        type="button"
        onClick={() => onForward?.()}
        disabled={!onForward}
        aria-label="Next slide"
        className={arrow}
      >
        <HugeiconsIcon icon={ArrowRight02Icon} size={22} strokeWidth={2.4} />
      </button>

      {onRestart && (
        <button
          type="button"
          onClick={onRestart}
          aria-label="Start over"
          className="flex size-9 shrink-0 items-center justify-center rounded-full text-[#f5f4ef]/60 hover:bg-white/5"
        >
          <HugeiconsIcon icon={RefreshIcon} size={20} strokeWidth={2.2} />
        </button>
      )}

      <SoundToggle />

      {xp !== null && (
        <div className="flex shrink-0 items-center gap-1 font-bold text-lg  text-[#f5f4ef]/60">
          <span>{xp}</span>
          <HugeiconsIcon className="fill-white/30" icon={FlashIcon} size={20} />
        </div>
      )}
    </div>
  );
}
