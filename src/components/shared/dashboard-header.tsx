"use client";

import { useBareScreen } from "#/hooks/use-bare-screen";

import { api } from "#/server/convex/_generated/api";
import {
  Book01Icon,
  CrownIcon,
  FireIcon,
  FlashIcon,
  Home01Icon,
  Menu01Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useQuery } from "convex/react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Popover, PopoverContent, PopoverTrigger } from "../ui/popover";

const tabs = [
  { href: "/", icon: Home01Icon, label: "Home" },
  { href: "/courses", icon: Book01Icon, label: "Courses" },
];

const hiddenPaths: (string | RegExp)[] = ["/courses"];

export function DashboardHeader({
  left,
  center,
  showMenu = true,
}: {
  left?: React.ReactNode;
  center?: React.ReactNode;
  showMenu?: boolean;
} = {}) {
  const bare = useBareScreen();
  const [now] = useState(() => Date.now());
  const stats = useQuery(api.learning.stats, { now });
  const pathname = usePathname();

  if (bare) return null;

  const mobileHidden =
    !left &&
    !center &&
    hiddenPaths.some((p) =>
      typeof p === "string" ? pathname.startsWith(p) : p.test(pathname),
    );

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  return (
    <header
      className={`${mobileHidden ? "hidden md:flex" : "flex"} items-center justify-between gap-4 border-b border-white/10 px-6 py-2 lg:px-12 sticky top-0 bg-background z-50`}
    >
      <div className="flex items-center gap-8">
        {left ?? (
          <>
            <Link href="/" className="shrink-0 text-lg font-medium">
              <Image src={"/tmw-logo.png"} alt="TMW" width={64} height={64} />
            </Link>
            <nav className="hidden items-center gap-6 text-sm md:flex">
              {tabs.map((tab) => (
                <Link
                  key={tab.href}
                  href={tab.href}
                  className={`-mb-4 flex items-center gap-2 border-b-2 pb-4 transition-colors ${
                    isActive(tab.href)
                      ? "border-white font-medium"
                      : "border-transparent text-[#f5f4ef]/60 hover:text-[#f5f4ef]"
                  }`}
                >
                  <HugeiconsIcon icon={tab.icon} size={16} />
                  {tab.label}
                </Link>
              ))}
            </nav>
          </>
        )}
      </div>

      {center && (
        <div className="flex flex-1 items-center justify-center">{center}</div>
      )}

      <div className="flex items-center gap-3">
        <Link
          href="/#plans"
          className="hidden items-center gap-1.5 rounded-full border border-white/20 px-4 py-1.5 text-sm transition-colors hover:bg-white/5 sm:flex"
        >
          <HugeiconsIcon icon={CrownIcon} size={14} />
          Go Premium
        </Link>
        <div className="flex items-center gap-1 rounded-full border-2 border-white/15 px-3 py-1.5 text-xl h-11">
          <HugeiconsIcon
            icon={FireIcon}
            size={20}
            className="text-orange-400"
          />
          {stats?.streak ?? 0}
        </div>
        <div className="flex items-center gap-1 rounded-full border-2 border-white/15 px-3 py-1.5 text-xl h-11">
          <HugeiconsIcon
            icon={FlashIcon}
            size={20}
            className="text-[#a3e635]"
          />
          {stats?.xp ?? 0}
        </div>
        {showMenu && (
          <Popover>
            <PopoverTrigger asChild>
              <button
                type="button"
                className="flex size-14 items-center justify-center rounded-3xl transition-colors hover:bg-white/5"
              >
                <HugeiconsIcon icon={Menu01Icon} size={26} />
                <span className="sr-only">Menu</span>
              </button>
            </PopoverTrigger>
            <PopoverContent className="max-w-[150px] p-2 z-60 mr-3 bg-background">
              <div className="flex flex-col gap-2">
                <Link
                  href="/profile"
                  className="hover:bg-white/5 rounded px-3 py-2 transition-colors"
                >
                  Profile
                </Link>
                <Link
                  href="/settings"
                  className="hover:bg-white/5 rounded px-3 py-2 transition-colors"
                >
                  Settings
                </Link>
                <Link
                  href="/logout"
                  className="hover:bg-white/5 rounded px-3 py-2 transition-colors"
                >
                  Logout
                </Link>
              </div>
            </PopoverContent>
          </Popover>
        )}
      </div>
    </header>
  );
}
