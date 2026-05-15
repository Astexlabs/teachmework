"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Home01Icon,
  Chart01Icon,
  UserCircleIcon,
  Group01Icon,
  Timer01Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";

const mainNav = [
  { href: "/dashboard", icon: Home01Icon, label: "home" },
  { href: "/dashboard/tests", icon: Timer01Icon, label: "tests" },
  { href: "/dashboard/progress", icon: Chart01Icon, label: "progress" },
  { href: "/dashboard/profile", icon: UserCircleIcon, label: "profile" },
];

const bottomNav = [
  { href: "/dashboard/madeby", icon: Group01Icon, label: "about" },
];

export function SidebarNav() {
  const path = usePathname();

  const isActive = (href: string) =>
    href === "/dashboard"
      ? path === "/dashboard" || path === "/dashboard/"
      : path === href || path.startsWith(`${href}/`);

  const linkClass = (href: string) =>
    `w-10 h-10 rounded-xl flex items-center justify-center transition-colors ${
      isActive(href)
        ? "bg-zinc-900 text-white"
        : "text-zinc-400 hover:text-zinc-700 hover:bg-zinc-100"
    }`;

  return (
    <>
      {/* desktop sidebar */}
      <nav className="hidden md:flex fixed left-0 top-0 h-full w-14 flex-col items-center py-5 bg-white z-20">
        <div className="mb-6 w-8 h-8 rounded-xl bg-zinc-900 flex items-center justify-center shrink-0">
          <span className="text-white text-xs font-bold">tm</span>
        </div>

        <div className="flex flex-col items-center gap-1 flex-1">
          {mainNav.map(({ href, icon, label }) => (
            <Link key={href} href={href} title={label} className={linkClass(href)}>
              <HugeiconsIcon icon={icon} size={20} />
            </Link>
          ))}
        </div>

        <div className="flex flex-col items-center gap-1 pb-2">
          {bottomNav.map(({ href, icon, label }) => (
            <Link key={href} href={href} title={label} className={linkClass(href)}>
              <HugeiconsIcon icon={icon} size={20} />
            </Link>
          ))}
        </div>
      </nav>

      {/* mobile bottom bar */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-20 bg-white/90 backdrop-blur flex items-center justify-around px-2 py-2 pb-safe">
        {[...mainNav, ...bottomNav].map(({ href, icon, label }) => (
          <Link
            key={href}
            href={href}
            className={`flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-xl transition-colors ${
              isActive(href) ? "text-zinc-900" : "text-zinc-400"
            }`}
          >
            <HugeiconsIcon icon={icon} size={22} />
            <span className="text-[10px] font-medium">{label}</span>
          </Link>
        ))}
      </nav>
    </>
  );
}
