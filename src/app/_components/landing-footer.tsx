"use client";

import Link from "next/link";
import {
  Asterisk02Icon,
  InstagramIcon,
  ThreadsIcon,
  TiktokIcon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";

const cols = [
  {
    title: "Company",
    links: [
      ["Blog", "/blog"],
      ["About", "#features"],
      ["Careers", "/dashboard"],
      ["Contact", "#faq"],
    ],
  },
  {
    title: "Support",
    links: [
      ["Help", "#faq"],
      ["Getting started", "/dashboard"],
      ["FAQs", "#faq"],
      ["Status", "#features"],
    ],
  },
];

export default function LandingFooter() {
  return (
    <footer
      className="relative overflow-hidden px-4 py-14 md:py-20"
      style={{
        backgroundColor: "#2d0a45",
        backgroundImage:
          "url('https://plus.unsplash.com/premium_vector-1742583512001-e25003a623e1?q=80&w=696&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D')",
        backgroundRepeat: "no-repeat",
        backgroundSize: "cover",
        backgroundPosition: "center",
      }}
    >
      <div className="pointer-events-none absolute -left-20 -top-16 h-full w-64 rounded-full bg-cyan-500/35 blur-3xl" />
      <div className="pointer-events-none absolute -right-16 top-0 h-full w-full rounded-full bg-violet-300/20 blur-3xl" />

      <div className="relative max-w-6xl mx-auto rounded-[2rem] bg-white/80 backdrop-blur-xl px-6 py-10 md:px-12 md:py-14">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          {cols.map((c) => (
            <div key={c.title}>
              <p className="text-sm font-bold text-zinc-900 mb-4">{c.title}</p>
              <ul className="space-y-2.5">
                {c.links.map(([label, href]) => (
                  <li key={label}>
                    <Link
                      href={href}
                      className="text-sm text-zinc-600 hover:text-zinc-900"
                    >
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="flex md:flex-row flex-col w-full items-center justify-between">
          <div className="md:my-8 my-4 flex flex-col sm:flex-row sm:items-center gap-3 md:max-w-lg w-full mx-auto md:mx-0">
            <Link
              href="/dashboard"
              className="inline-flex items-center justify-center rounded-full bg-[#1e3932] px-6 py-4 text-sm font-bold text-white hover:bg-[#2d4a42] shrink-0"
            >
              Get started for free
            </Link>
            <Link
              href="/dashboard"
              className="inline-flex items-center justify-center rounded-full bg-lime-400 px-6 py-4 text-sm font-bold text-white hover:bg-lime-600 shrink-0"
            >
              Tell your friends
            </Link>
          </div>
          <div className="grid grid-cols-4 gap-2 pl-1 md:w-[30%] w-full">
            {[
              { icon: Asterisk02Icon, href: "https://teachmework.com" },
              { icon: ThreadsIcon, href: "https://threads.net" },
              { icon: TiktokIcon, href: "https://tiktok.com" },
              { icon: InstagramIcon, href: "https://instagram.com" },
            ].map(({ icon, href }, i) => (
              <a
                key={i}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                className="flex h-10 w-full items-center justify-center rounded-full bg-black text-white hover:opacity-90"
              >
                <HugeiconsIcon icon={icon} size={18} strokeWidth={2} />
              </a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
