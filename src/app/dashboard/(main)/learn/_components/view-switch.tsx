"use client";

import Link from "next/link";

const TABS = [
  { view: "chat", label: "Ask", href: "/learn" },
  { view: "history", label: "History", href: "/learn?view=history" },
];

// no container and no divider - only the one you're on gets a shape, which is
// all it takes to say which that is
export function ViewSwitch({ active }: { active: string }) {
  return (
    <nav className="flex items-center justify-center gap-1">
      {TABS.map((t) => (
        <Link
          key={t.view}
          href={t.href}
          className={`rounded-full px-5 py-2 text-base font-semibold transition-colors ${
            active === t.view
              ? "bg-white/10 text-[#f5f4ef]"
              : "text-[#f5f4ef]/40 hover:text-[#f5f4ef]/70"
          }`}
        >
          {t.label}
        </Link>
      ))}
    </nav>
  );
}
