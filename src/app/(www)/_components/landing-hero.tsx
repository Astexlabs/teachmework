import { auth } from "@clerk/nextjs/server";
import Link from "next/link";
import Image from "next/image";
import { headers } from "next/headers";
import { Faculty_Glyphic } from "next/font/google";
import { HugeiconsIcon } from "@hugeicons/react";
import { AppleIcon } from "@hugeicons/core-free-icons";

import { toAppHost } from "#/lib/app-host";

const serif = Faculty_Glyphic({ weight: "400", subsets: ["latin"] });

export default async function LandingHero() {
  const { userId } = await auth();
  const host = (await headers()).get("host") ?? "";
  const dashboardHref = `//${toAppHost(host)}`;

  return (
    <section className="min-h-screen">
      <div className="grid items-center gap-12 px-12 lg:grid-cols-2 pt-4">
        <div className="mx-auto flex w-full max-w-xl flex-col items-center text-center">
          <h1
            className={`${serif.className} text-4xl leading-[1.05] md:text-6xl`}
          >
            <span className="block">Learn what&apos;s</span>
            <span className="block">next</span>
          </h1>
          <p className="mt-6 text-lg text-[#f5f4ef]/70">
            Skills-first STEM tutorials for big ambitions
          </p>

          <div className="mt-6 flex w-full flex-col gap-4 rounded-4xl border border-white/10 bg-[#141412]/40 p-6 backdrop-blur-xl md:p-8 max-w-sm">
            {userId ? (
              <Link
                href={dashboardHref}
                className="flex items-center justify-center rounded-full bg-white py-3 text-sm font-medium text-black transition-colors hover:bg-white/85"
              >
                Proceed to dashboard
              </Link>
            ) : (
              <Link
                href={dashboardHref}
                className="rounded-full bg-white py-3 text-center text-sm font-medium text-black transition-colors hover:bg-white/85"
              >
                Start learning
              </Link>
            )}
            {!userId && (
              <p className="text-xs text-[#f5f4ef]/50">
                By continuing, you acknowledge TeachMeWork&apos;s{" "}
                <a
                  href="#"
                  className="underline underline-offset-2 hover:text-[#f5f4ef]/80"
                >
                  Privacy Policy
                </a>
                .
              </p>
            )}
          </div>

          <button
            type="button"
            disabled
            className="mt-6 flex items-center gap-2.5 rounded-full border border-white/15 px-5 py-3 text-sm transition-colors opacity-40"
          >
            <HugeiconsIcon icon={AppleIcon} size={18} />
            Download mobile app
          </button>
          <span className="text-xs mt-1 opacity-40">Coming soon</span>
        </div>

        <div className="relative h-[420px] max-w-xl overflow-hidden rounded-2xl lg:h-[86vh]">
          <Image
            src="https://images.unsplash.com/photo-1434030216411-0b793f4b4173?q=80&w=1600&auto=format&fit=crop"
            alt="Student working through STEM notes and experiments"
            fill
            sizes="(min-width: 1024px) 50vw, 100vw"
            className="object-cover"
            preload
          />
        </div>
      </div>
    </section>
  );
}
