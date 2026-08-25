"use client";

import { Chatting01Icon, Queue02Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";

const TABS = [
  { view: "chat", label: "Ask", icon: Chatting01Icon },
  { view: "history", label: "History", icon: Queue02Icon },
] as const;

// No container and no divider - only the one you're on gets a shape, which is
// all it takes to say which that is.
//
// Buttons, not links: both views are already mounted, so switching is a state
// change. a link would send next off for a fresh payload to render what is
// sitting right there.
export function ViewSwitch({
  active,
  onPick,
}: {
  active: string;
  onPick: (view: "chat" | "history") => void;
}) {
  return (
    <nav className="flex items-center justify-center border-2 rounded-full overflow-clip bg-muted/50">
      {TABS.map((t) => (
        <button
          key={t.view}
          type="button"
          onClick={() => onPick(t.view)}
          className={`rounded-[1.1618em] gap-1 flex items-center px-5 py-1.5 text-sm font-bold transition-colors ${
            active === t.view
              ? "bg-white/10 text-[#f5f4ef]"
              : "text-[#f5f4ef]/40 hover:text-[#f5f4ef]/70"
          }`}
        >
          <HugeiconsIcon
            icon={t.icon}
            size={16}
            className={`${active === t.view ? "fill-primary/50" : ""}`}
          />
          {t.label}
        </button>
      ))}
    </nav>
  );
}
