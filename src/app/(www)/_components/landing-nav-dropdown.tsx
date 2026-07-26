"use client";

import { DropdownMenu } from "radix-ui";
import Link from "next/link";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowDown01Icon } from "@hugeicons/core-free-icons";

type NavDropdownItem = { label: string; href: string };

export function LandingNavDropdown({
  label,
  items,
  moreHref,
  moreLabel,
}: {
  label: string;
  items: NavDropdownItem[];
  moreHref?: string;
  moreLabel?: string;
}) {
  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger className="group flex items-center gap-1 text-sm text-[#f5f4ef]/80 outline-none transition-colors hover:text-white data-[state=open]:text-white">
        {label}
        <HugeiconsIcon
          icon={ArrowDown01Icon}
          size={14}
          strokeWidth={1.5}
          className="transition-transform group-data-[state=open]:rotate-180"
        />
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content
          align="start"
          sideOffset={16}
          className="z-999 min-w-48 rounded-2xl border border-white/10 bg-[#141412]/95 p-1.5 text-[#f5f4ef] shadow-none backdrop-blur-xl"
        >
          {items.map((item) => (
            <DropdownMenu.Item key={item.href} asChild>
              <Link
                href={item.href}
                className="block cursor-pointer rounded-xl px-3 py-2 text-sm text-[#f5f4ef]/80 outline-none transition-colors hover:bg-white/10 hover:text-white data-highlighted:bg-white/10 data-highlighted:text-white"
              >
                {item.label}
              </Link>
            </DropdownMenu.Item>
          ))}
          {moreHref && (
            <>
              <DropdownMenu.Separator className="my-1 h-px bg-white/10" />
              <DropdownMenu.Item asChild>
                <Link
                  href={moreHref}
                  className="block cursor-pointer rounded-xl px-3 py-2 text-sm text-[#f5f4ef]/50 outline-none transition-colors hover:bg-white/10 hover:text-white data-highlighted:bg-white/10 data-highlighted:text-white"
                >
                  {moreLabel}
                </Link>
              </DropdownMenu.Item>
            </>
          )}
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}
