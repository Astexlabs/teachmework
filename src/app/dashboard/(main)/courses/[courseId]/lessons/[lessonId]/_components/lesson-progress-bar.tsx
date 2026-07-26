"use client";

import {
  Cancel01Icon,
  FlashIcon,
  RefreshIcon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";

export function LessonProgressBar({
  onClose,
  onRestart,
  total,
  current,
  xp,
}: {
  onClose: () => void;
  // null when they're at the start anyway, so there's nothing to restart
  onRestart: (() => void) | null;
  total: number;
  current: number;
  xp: number;
}) {
  return (
    <div className="sticky top-0 z-30 flex items-center gap-3 bg-[#141412] px-4 py-4">
      <button
        type="button"
        onClick={onClose}
        aria-label="Leave lesson"
        className="flex size-9 shrink-0 items-center justify-center rounded-full text-[#f5f4ef]/60 hover:bg-white/5"
      >
        <HugeiconsIcon icon={Cancel01Icon} size={24} strokeWidth={2.2} />
      </button>

      <div className="flex flex-1 gap-1.5">
        {Array.from({ length: total }, (_, i) => (
          <div
            key={i}
            className={`h-2.5 flex-1 rounded-full transition-colors duration-300 ${
              i < current ? "bg-primary" : "bg-white/10"
            }`}
          />
        ))}
      </div>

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

      <div className="flex shrink-0 items-center gap-1 text-sm font-semibold text-[#f5f4ef]/60">
        <span>{xp}</span>
        <HugeiconsIcon icon={FlashIcon} size={18} />
      </div>
    </div>
  );
}
