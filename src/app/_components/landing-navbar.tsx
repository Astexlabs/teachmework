"use client";

import { useState } from "react";
import Link from "next/link";
import { SignInButton, Show, UserButton } from "@clerk/nextjs";
import { MenuTwoLineIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  Sheet,
  SheetContent,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

const links = [
  { href: "#features", label: "Products" },
  { href: "#features", label: "Templates" },
  { href: "/dashboard", label: "Marketplace" },
  { href: "/blog", label: "Learn" },
  { href: "#faq", label: "Pricing" },
];

export default function LandingNavbar() {
  const [open, setOpen] = useState(false);

  return (
    <header className="fixed max-w-6xl left-1/2 -translate-x-1/2 w-full top-4 z-50 px-3 md:px-6">
      <div className="max-w-5xl mx-auto flex items-center gap-3 rounded-full bg-white py-2 px-4 md:px-6 md:py-4">
        <Link href="/" className="shrink-0 text-[#1e3932] font-extrabold text-lg md:text-xl">
          TeachMeWork<span className="text-[#1e3932]">*</span>
        </Link>
        <nav className="hidden lg:flex flex-1 items-center justify-center gap-6 min-w-0">
          {links.map((l) => (
            <Link
              key={l.label}
              href={l.href}
              className="text-sm font-medium text-[#1e3932]/80 hover:text-[#1e3932] whitespace-nowrap"
            >
              {l.label}
            </Link>
          ))}
        </nav>
        <span className="flex-1 min-w-0 lg:hidden" aria-hidden />
        <div className="lg:hidden shrink-0">
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <button
                className="rounded-full text-[#1e3932] size-14 hover:bg-zinc-100 transition-colors flex items-center justify-center"
                aria-label="Open menu"
              >
                <HugeiconsIcon icon={MenuTwoLineIcon} size={32} strokeWidth={2} />
              </button>
            </SheetTrigger>
            <SheetContent
              side="right"
              className="border-0 bg-white w-full h-full max-w-none sm:max-w-md sm:h-auto sm:w-[min(100%,20rem)] gap-0"
            >
              <SheetHeader className="border-b border-zinc-100 pb-4">
                <SheetTitle className="text-left text-[#1e3932] font-bold">Menu</SheetTitle>
              </SheetHeader>
              <nav className="flex flex-col py-2">
                {links.map((l) => (
                  <Link
                    key={l.label}
                    href={l.href}
                    onClick={() => setOpen(false)}
                    className="px-6 py-3.5 text-base font-medium text-[#1e3932]/90 active:bg-zinc-50 rounded-xl"
                  >
                    {l.label}
                  </Link>
                ))}
              </nav>
              <SheetFooter className="border-t border-zinc-100 sm:flex-col gap-3">
                <Show when="signed-out">
                  <SignInButton mode="modal">
                    <button
                      type="button"
                      onClick={() => setOpen(false)}
                      className="w-full rounded-full bg-zinc-100 px-4 py-3 text-sm font-medium text-[#1e3932] hover:bg-zinc-200/80"
                    >
                      Log in
                    </button>
                  </SignInButton>
                  <Link
                    href="/dashboard"
                    onClick={() => setOpen(false)}
                    className="flex w-full items-center justify-center rounded-full bg-[#1e3932] px-4 py-3 text-sm font-medium text-white hover:bg-[#2d4a42]"
                  >
                    Get started for free
                  </Link>
                </Show>
                <Show when="signed-in">
                  <Link
                    href="/dashboard"
                    onClick={() => setOpen(false)}
                    className="flex w-full items-center justify-center rounded-full bg-zinc-100 px-4 py-3 text-sm font-medium text-[#1e3932] hover:bg-zinc-200/80"
                  >
                    Dashboard
                  </Link>
                  <div className="flex justify-center pt-1">
                    <UserButton />
                  </div>
                </Show>
              </SheetFooter>
            </SheetContent>
          </Sheet>
        </div>
        <div className="hidden lg:flex flex-none items-center justify-end gap-2">
          <Show when="signed-out">
            <SignInButton mode="modal">
              <button
                type="button"
                className="rounded-full bg-zinc-100 px-3 py-3 text-xs md:text-sm font-medium text-[#1e3932] hover:bg-zinc-200/80"
              >
                Log in
              </button>
            </SignInButton>
            <Link
              href="/dashboard"
              className="rounded-full bg-[#1e3932] px-3 py-3 text-xs md:text-sm font-medium text-white hover:bg-[#2d4a42]"
            >
              Get started for free
            </Link>
          </Show>
          <Show when="signed-in">
            <Link
              href="/dashboard"
              className="rounded-full bg-zinc-100 px-3 py-2 text-xs md:text-sm font-medium text-[#1e3932] hover:bg-zinc-200/80"
            >
              Dashboard
            </Link>
            <UserButton />
          </Show>
        </div>
      </div>
    </header>
  );
}
