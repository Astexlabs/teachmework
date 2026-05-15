"use client";

import { useQuery } from "convex/react";
import { useConvexAuth } from "convex/react";
import { SignInButton } from "@clerk/nextjs";
import Link from "next/link";
import Image from "next/image";
import { SmileDizzyIcon, BookOpen01Icon, PartyIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";

import { api } from "#/server/convex/_generated/api";

export default function ProgressPage() {
  const { isAuthenticated, isLoading } = useConvexAuth();
  const summary = useQuery(api.progress.mySummary, isAuthenticated ? {} : "skip");

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-7 h-7 rounded-full border-2 border-zinc-200 border-t-zinc-900 animate-spin" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[70vh] px-6 text-center">
        <HugeiconsIcon icon={SmileDizzyIcon} size={40} className="text-zinc-300 mb-3" />
        <h2 className="font-bold text-zinc-900 mb-1">Sign in to track progress</h2>
        <p className="text-sm text-zinc-500 mb-5">Your completed lessons and course progress will appear here.</p>
        <SignInButton mode="modal">
          <button className="bg-zinc-900 text-white text-sm font-medium px-6 py-2.5 rounded-full">
            Sign in
          </button>
        </SignInButton>
      </div>
    );
  }

  if (summary === undefined) {
    return (
      <div className="px-4 pt-6 max-w-lg mx-auto">
        <div className="mb-6 h-8 w-40 rounded-xl bg-zinc-200 animate-pulse" />
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-20 rounded-2xl bg-zinc-200 animate-pulse mb-3" />
        ))}
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-full">
      <header className="sticky top-0 z-10 bg-zinc-50/80 backdrop-blur px-4 py-3">
        <h1 className="text-lg font-bold text-zinc-900">Progress</h1>
        <p className="text-xs text-zinc-400">
          {summary && summary.totalDone > 0
            ? `${summary.totalDone} lesson${summary.totalDone !== 1 ? "s" : ""} completed so far`
            : "Start a lesson and your progress will begin to show here"}
        </p>
      </header>

      <main className="flex-1 px-4 pt-4 pb-6 max-w-lg mx-auto w-full">
        {!summary || summary.courses.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <HugeiconsIcon icon={BookOpen01Icon} size={40} className="text-zinc-300 mb-3" />
            <h2 className="font-semibold text-zinc-800 mb-1">Nothing yet</h2>
            <p className="text-sm text-zinc-500 mb-5">
              Open a course, complete a lesson, and your progress summary will appear here.
            </p>
            <Link
              href="/dashboard"
              className="bg-zinc-900 text-white text-sm font-medium px-6 py-2.5 rounded-full"
            >
              Open library
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            <p className="text-xs text-zinc-400 font-medium uppercase mb-4">
              {summary?.courses.length} course{summary?.courses.length !== 1 ? "s" : ""} in progress
            </p>
            {(summary?.courses ?? []).map((c) => (
              <Link key={c.courseId} href={`/dashboard/courses/${c.courseId}`}>
                <div className="flex gap-3 bg-white rounded-2xl p-3 active:scale-[0.98] transition-transform">
                  {c.thumbnail && (
                    <div className="relative w-16 h-16 rounded-xl overflow-hidden shrink-0">
                      <Image src={c.thumbnail} alt={c.title} fill className="object-cover" sizes="64px" />
                    </div>
                  )}
                  <div className="flex-1 min-w-0 flex flex-col justify-center">
                    <p className="font-semibold text-sm text-zinc-900 truncate">{c.title}</p>
                    <p className="text-xs text-zinc-400 mt-0.5">by {c.instructorName}</p>
                    <div className="mt-2">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-xs text-zinc-500">
                          {c.done}/{c.total} videos
                        </span>
                        <span
                          className={`flex items-center gap-1 text-xs font-semibold ${c.pct === 100 ? "text-emerald-600" : "text-zinc-700"}`}
                        >
                          {c.pct === 100 ? (
                            <>
                              <HugeiconsIcon icon={PartyIcon} size={13} />
                              Complete
                            </>
                          ) : (
                            `${c.pct}%`
                          )}
                        </span>
                      </div>
                      <div className="h-1.5 w-full rounded-full bg-zinc-100 overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all ${c.pct === 100 ? "bg-emerald-500" : "bg-zinc-900"}`}
                          style={{ width: `${c.pct}%` }}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
