"use client";

import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "#/components/ui/sheet";
import { SignInButton } from "@clerk/nextjs";
import { Menu01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import Link from "next/link";
import { LandingNavGroup } from "./landing-nav-group";

type NavLink = { label: string; href: string };

export function LandingNavMobileMenu({
  signedIn,
  dashboardHref,
  subjects,
  levels,
  pages,
}: {
  signedIn: boolean;
  dashboardHref: string;
  subjects: NavLink[];
  levels: NavLink[];
  pages: NavLink[];
}) {
  return (
    <Sheet>
      <SheetTrigger className="flex size-9 items-center justify-center rounded-full border border-white/15 text-[#f5f4ef] transition-colors hover:bg-white/10 lg:hidden">
        <HugeiconsIcon icon={Menu01Icon} size={18} strokeWidth={1.5} />
        <span className="sr-only">Open menu</span>
      </SheetTrigger>
      <SheetContent
        side="right"
        className="z-1000 w-full border-l border-white/10 bg-[#141412] text-[#f5f4ef] sm:max-w-xs"
      >
        <SheetHeader>
          <SheetTitle className="text-[#f5f4ef]">
            teach<span className="text-[#a3e635]">me</span>work
          </SheetTitle>
        </SheetHeader>

        <div className="flex flex-1 flex-col gap-6 overflow-y-auto px-6 pb-6">
          <LandingNavGroup
            label="Subjects"
            links={subjects}
            moreHref="/#courses"
            moreLabel="All subjects"
          />
          <LandingNavGroup
            label="Level"
            links={levels}
            moreHref="/#courses"
            moreLabel="All levels"
          />
          <div className="flex flex-col gap-1 border-t border-white/10 pt-4">
            {pages.map((p) => (
              <Link
                key={p.href}
                href={p.href}
                className="rounded-xl px-3 py-2 text-sm text-[#f5f4ef]/80 transition-colors hover:bg-white/10 hover:text-white"
              >
                {p.label}
              </Link>
            ))}
          </div>
        </div>

        <div className="mt-auto flex flex-col gap-3 border-t border-white/10 p-6">
          {signedIn ? (
            <Link
              href={dashboardHref}
              className="rounded-full bg-white py-3 text-center text-sm font-medium text-black transition-colors hover:bg-white/85"
            >
              Go to dashboard
            </Link>
          ) : (
            <>
              <SignInButton mode="modal">
                <button
                  type="button"
                  className="rounded-full border border-white/20 py-3 text-sm transition-colors hover:bg-white/5"
                >
                  Log in
                </button>
              </SignInButton>
              <SignInButton mode="modal">
                <button
                  type="button"
                  className="rounded-full bg-white py-3 text-sm font-medium text-black transition-colors hover:bg-white/85"
                >
                  Start learning
                </button>
              </SignInButton>
            </>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}
