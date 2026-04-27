"use client";

import { useUser, SignInButton, SignOutButton } from "@clerk/nextjs";
import { useQuery } from "convex/react";
import { api } from "@/server/convex/_generated/api";
import { useConvexAuth } from "convex/react";
import Link from "next/link";
import Image from "next/image";
import { UserCircleIcon, Logout01Icon, BookOpen01Icon, Tick02Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";

export default function ProfilePage() {
  const { user, isLoaded } = useUser();
  const { isAuthenticated } = useConvexAuth();
  const summary = useQuery(api.progress.mySummary, isAuthenticated ? {} : "skip");

  if (!isLoaded) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-7 h-7 rounded-full border-2 border-zinc-200 border-t-zinc-900 animate-spin" />
      </div>
    );
  }

  if (!isAuthenticated || !user) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[70vh] px-6 text-center">
        <div className="w-16 h-16 rounded-full bg-zinc-100 flex items-center justify-center mb-4">
          <HugeiconsIcon icon={UserCircleIcon} size={32} className="text-zinc-400" />
        </div>
        <h2 className="font-bold text-zinc-900 mb-1">who are you?</h2>
        <p className="text-sm text-zinc-500 mb-5">sign in abeg, make we know who dey here</p>
        <SignInButton mode="modal">
          <button className="bg-zinc-900 text-white text-sm font-medium px-6 py-2.5 rounded-full">
            sign in
          </button>
        </SignInButton>
      </div>
    );
  }

  const totalDone = summary?.totalDone ?? 0;
  const coursesStarted = summary?.courses.length ?? 0;
  const coursesFinished = summary?.courses.filter((c) => c.pct === 100).length ?? 0;

  return (
    <div className="flex flex-col min-h-full">
      <header className="sticky top-0 z-10 bg-zinc-50/80 backdrop-blur px-4 py-3">
        <h1 className="text-lg font-bold text-zinc-900">profile</h1>
        <p className="text-xs text-zinc-400">your own corner</p>
      </header>

      <main className="px-4 pt-6 pb-10 max-w-lg mx-auto w-full">
        <div className="flex items-center gap-4 mb-8">
          {user.imageUrl ? (
            <Image
              src={user.imageUrl}
              alt={user.fullName ?? ""}
              width={64}
              height={64}
              className="rounded-full shrink-0"
            />
          ) : (
            <div className="w-16 h-16 rounded-full bg-zinc-200 flex items-center justify-center text-xl font-bold text-zinc-500">
              {(user.fullName ?? user.firstName ?? "U")[0]}
            </div>
          )}
          <div>
            <p className="font-bold text-zinc-900 text-lg leading-tight">
              {user.fullName ?? user.firstName ?? "no name"}
            </p>
            <p className="text-sm text-zinc-400 mt-0.5">
              {user.primaryEmailAddress?.emailAddress}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-3 mb-8">
          <StatCard value={totalDone} label="videos done" />
          <StatCard value={coursesStarted} label="courses started" />
          <StatCard value={coursesFinished} label="completed" />
        </div>

        {summary && summary.courses.length > 0 && (
          <div className="mb-8">
            <h2 className="text-xs font-semibold text-zinc-400 uppercase mb-3">where you dey</h2>
            <div className="space-y-2">
              {summary.courses.slice(0, 4).map((c) => (
                <Link key={c.courseId} href={`/courses/${c.courseId}`}>
                  <div className="flex items-center gap-3 bg-white rounded-xl p-3 active:scale-[0.98] transition-transform">
                    {c.thumbnail && (
                      <div className="relative w-10 h-10 rounded-lg overflow-hidden shrink-0">
                        <Image src={c.thumbnail} alt={c.title} fill className="object-cover" sizes="40px" />
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-zinc-800 truncate">{c.title}</p>
                      <div className="flex items-center gap-2 mt-1">
                        <div className="h-1 flex-1 rounded-full bg-zinc-100">
                          <div
                            className={`h-full rounded-full ${c.pct === 100 ? "bg-emerald-500" : "bg-zinc-800"}`}
                            style={{ width: `${c.pct}%` }}
                          />
                        </div>
                        <span className="text-[10px] text-zinc-400 shrink-0">{c.pct}%</span>
                      </div>
                    </div>
                    {c.pct === 100 && (
                      <HugeiconsIcon icon={Tick02Icon} size={16} className="text-emerald-500 shrink-0" />
                    )}
                  </div>
                </Link>
              ))}
              {summary.courses.length > 4 && (
                <Link href="/progress" className="block text-center text-xs text-zinc-400 pt-1 underline">
                  see all {summary.courses.length} courses
                </Link>
              )}
            </div>
          </div>
        )}

        {(!summary || summary.courses.length === 0) && (
          <div className="bg-white rounded-2xl p-5 mb-8 text-center">
            <HugeiconsIcon icon={BookOpen01Icon} size={28} className="text-zinc-300 mx-auto mb-2" />
            <p className="text-sm text-zinc-500">you never start any course</p>
            <Link
              href="/"
              className="inline-block mt-3 text-sm font-medium text-zinc-900 underline"
            >
              make we go pick one
            </Link>
          </div>
        )}

        <SignOutButton>
          <button className="w-full flex items-center justify-center gap-2 text-sm text-red-500 py-3 rounded-xl bg-white active:bg-red-50 transition-colors">
            <HugeiconsIcon icon={Logout01Icon} size={16} />
            sign out
          </button>
        </SignOutButton>
      </main>
    </div>
  );
}

function StatCard({ value, label }: { value: number; label: string }) {
  return (
    <div className="bg-white rounded-2xl p-4 text-center">
      <p className="text-2xl font-bold text-zinc-900">{value}</p>
      <p className="text-[10px] text-zinc-400 mt-0.5 leading-tight">{label}</p>
    </div>
  );
}
