"use client";

import { cn } from "@/lib/utils";
import {
  Book01Icon,
  Home01Icon,
  Timer01Icon,
  UnfoldLessIcon,
  UnfoldMoreIcon,
  UserIcon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { usePathname, useRouter } from "next/navigation";

import { useBareScreen } from "#/hooks/use-bare-screen";
import { useState } from "react";

type Tab = { title: string; href: string; icon: typeof Home01Icon };

const tabs: Tab[] = [
  { title: "Home", href: "/", icon: Home01Icon },
  { title: "Courses", href: "/courses", icon: Book01Icon },
  { title: "Tests", href: "/tests", icon: Timer01Icon },
  { title: "Profile", href: "/profile", icon: UserIcon },
];

const MAX_VISIBLE = 3;
const EASE = "cubic-bezier(0.65,0,0.35,1)";

const MobileBottomNavbar = () => {
  const bare = useBareScreen();

  const pathname = usePathname();
  const router = useRouter();
  const [expanded, setExpanded] = useState(false);

  // course detail screen has its own header/scroll chrome - the floating
  // nav just eats space there, so hide it (catalog list keeps it)
  if (bare) return null;
  if (pathname.startsWith("/courses/")) return null;

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  const overflowing = tabs.length > 4;
  const visibleTabs = overflowing ? tabs.slice(0, MAX_VISIBLE) : tabs;
  const totalSlots = visibleTabs.length + (overflowing ? 1 : 0);
  const activeIndex = visibleTabs.findIndex((tab) => isActive(tab.href));

  const iconTabClass = (href: string) =>
    `relative z-10 flex h-14 items-center justify-center rounded-2xl transition-colors ${
      isActive(href) ? "text-white" : "text-neutral-500 hover:text-white/80"
    }`;

  const listRowClass = (href: string) =>
    `flex items-center gap-4 rounded-full px-4 py-3 transition-colors ${
      isActive(href)
        ? "bg-white/15 text-white"
        : "text-white/60 hover:bg-white/5 hover:text-white/80"
    }`;

  return (
    <>
      {/* fades page content into the navbar instead of a hard edge */}
      <div className="pointer-events-none fixed inset-x-0 bottom-0 z-40 h-36 backdrop-blur-2xl mask-[linear-gradient(to_top,black,transparent)] md:hidden" />

      {expanded && (
        <button
          type="button"
          aria-label="Close menu"
          onClick={() => setExpanded(false)}
          className="fixed inset-0 z-40 cursor-default md:hidden"
        />
      )}

      <div className="fixed inset-x-0 bottom-4 z-50 mx-auto w-fit min-w-xs md:hidden">
        <div
          className={cn(
            "w-full overflow-hidden border border-muted/80 bg-muted/30 backdrop-blur-3xl rounded-[3em] transition-[border-radius] duration-300 ease-[cubic-bezier(0.65,0,0.35,1)]",
            expanded ? "rounded-[2.4em]" : "rounded-[3em]",
          )}
        >
          <div
            className={`grid transition-all duration-300 ease-out ${
              expanded
                ? "grid-rows-[0fr] opacity-0"
                : "grid-rows-[1fr] opacity-100"
            }`}
          >
            <div className="overflow-hidden">
              <div
                className="relative grid p-2"
                style={{ gridTemplateColumns: `repeat(${totalSlots}, 1fr)` }}
              >
                {activeIndex >= 0 && (
                  <div
                    className="absolute top-2 h-14 rounded-full bg-white/10 transition-transform duration-300"
                    style={{
                      left: "0.5rem",
                      width: `calc((100% - 1rem) / ${totalSlots})`,
                      transform: `translateX(calc(${activeIndex} * 100%))`,
                      transitionTimingFunction: EASE,
                    }}
                  />
                )}

                {visibleTabs.map((tab) => (
                  <button
                    key={tab.href}
                    type="button"
                    onClick={() => router.push(tab.href)}
                    className={cn(
                      iconTabClass(tab.href),
                      "cursor-pointer hover:bg-muted/40 rounded-full",
                    )}
                  >
                    <HugeiconsIcon
                      icon={tab.icon}
                      size={28}
                      strokeWidth={isActive(tab.href) ? 2.2 : 2}
                      className={cn(
                        isActive(tab.href)
                          ? "fill-primary text-neutral-800 stroke-neutral-800"
                          : "fill-none",
                      )}
                    />
                    <span className="sr-only">{tab.title}</span>
                  </button>
                ))}

                {overflowing && (
                  <button
                    type="button"
                    onClick={() => setExpanded(true)}
                    className="relative z-10 flex h-14 items-center justify-center rounded-2xl text-white/50 transition-colors hover:text-white/80"
                  >
                    <HugeiconsIcon
                      icon={UnfoldMoreIcon}
                      size={24}
                      strokeWidth={1.8}
                    />
                    <span className="sr-only">More</span>
                  </button>
                )}
              </div>
            </div>
          </div>

          {overflowing && (
            <div
              className={`grid transition-all duration-300 ease-out ${
                expanded
                  ? "grid-rows-[1fr] opacity-100"
                  : "grid-rows-[0fr] opacity-0"
              }`}
            >
              <div className="overflow-hidden">
                <div className="flex flex-col gap-1 p-2">
                  {tabs.map((tab) => (
                    <button
                      key={tab.href}
                      type="button"
                      onClick={() => {
                        setExpanded(false);
                        router.push(tab.href);
                      }}
                      className={listRowClass(tab.href)}
                    >
                      <HugeiconsIcon
                        icon={tab.icon}
                        size={22}
                        strokeWidth={1.8}
                        className="shrink-0"
                      />
                      <span className="text-base font-medium">{tab.title}</span>
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => setExpanded(false)}
                    className={listRowClass("")}
                  >
                    <HugeiconsIcon
                      icon={UnfoldLessIcon}
                      size={22}
                      strokeWidth={1.8}
                      className="shrink-0"
                    />
                    <span className="text-base font-medium">Less</span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default MobileBottomNavbar;


