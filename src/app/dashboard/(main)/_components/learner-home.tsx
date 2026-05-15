"use client";

import Image from "next/image";
import Link from "next/link";
import { SignInButton, UserButton, Show } from "@clerk/nextjs";
import { useQuery } from "convex/react";
import { useMemo, useState } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  Award03Icon,
  Cancel01Icon,
  Search01Icon,
  SmartPhone01Icon,
  Timer01Icon,
} from "@hugeicons/core-free-icons";

import { api } from "#/server/convex/_generated/api";

export function LearnerHome() {
  const courses = useQuery(api.courses.list);
  const dashboard = useQuery(api.learnerProfiles.dashboard, {});
  const [search, setSearch] = useState("");

  const filtered = useMemo(() => {
    if (!courses) return [];
    const q = search.trim().toLowerCase();
    if (!q) return courses;
    return courses.filter(
      (course) =>
        course.title.toLowerCase().includes(q) ||
        course.description.toLowerCase().includes(q) ||
        course.instructorName.toLowerCase().includes(q),
    );
  }, [courses, search]);

  return (
    <div className="min-h-full bg-[#f7f6f1]">
      <header className="sticky top-0 z-10 bg-[#f7f6f1]/95 px-4 pt-4 pb-3 backdrop-blur">
        <div className="mx-auto flex w-full max-w-4xl items-start justify-between gap-3">
          <div>
            <p className="text-xs font-medium text-[#587067]">
              {dashboard?.profile?.stage === "secondary"
                ? "Senior secondary prep"
                : "Study dashboard"}
            </p>
            <h1 className="mt-1 text-[1.35rem] font-semibold leading-tight text-[#17352e]">
              {dashboard?.recommendations.heroTitle || "Study with more direction"}
            </h1>
            <p className="mt-1 max-w-xl text-sm leading-6 text-[#587067]">
              {dashboard?.recommendations.heroBody ||
                "Choose what matters, practise with intent, and keep your progress visible."}
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Show when="signed-out">
              <SignInButton mode="modal">
                <button className="rounded-full bg-[#123b32] px-4 py-2 text-sm font-semibold text-white">
                  Sign in
                </button>
              </SignInButton>
            </Show>
            <Show when="signed-in">
              <UserButton />
            </Show>
          </div>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-4xl flex-col gap-5 px-4 pb-28 pt-4">
        <div className="grid gap-3 md:grid-cols-[1.7fr_1fr_1fr]">
          <div className="rounded-[2rem] bg-[#123b32] px-5 py-5 text-white">
            <p className="text-xs font-medium text-white/70">Next step</p>
            <p className="mt-2 text-lg font-semibold">
              {dashboard?.recommendations.nextAction.label || "Set your study path"}
            </p>
            <p className="mt-2 text-sm leading-6 text-white/75">
              {dashboard?.recommendations.nextAction.reason ||
                "Tell us your level and subjects so the app can guide you well."}
            </p>
            <Link
              href={dashboard?.recommendations.nextAction.href || "/dashboard/profile"}
              className="mt-4 inline-flex rounded-full bg-white px-4 py-2 text-sm font-semibold text-[#123b32]"
            >
              Continue
            </Link>
          </div>

          <div className="rounded-[2rem] bg-white px-5 py-5 text-[#17352e]">
            <HugeiconsIcon icon={Award03Icon} size={18} className="text-[#123b32]" />
            <p className="mt-4 text-sm font-semibold">
              {dashboard?.recommendations.tournament.label || "Weekly ladder"}
            </p>
            <p className="mt-2 text-sm leading-6 text-[#587067]">
              {dashboard?.recommendations.tournament.detail ||
                "Timed rounds and weekly movement help you stay sharp."}
            </p>
            <Link href="/dashboard/tests" className="mt-4 inline-block text-sm font-semibold text-[#123b32]">
              Open tests
            </Link>
          </div>

          <div className="rounded-[2rem] bg-[#dfe8e2] px-5 py-5 text-[#17352e]">
            <HugeiconsIcon icon={SmartPhone01Icon} size={18} className="text-[#123b32]" />
            <p className="mt-4 text-sm font-semibold">Install the app</p>
            <p className="mt-2 text-sm leading-6 text-[#587067]">
              Add TeachMeWork to your home screen for a cleaner mobile flow and reminders.
            </p>
            <Link href="/dashboard/profile" className="mt-4 inline-block text-sm font-semibold text-[#123b32]">
              Set reminders
            </Link>
          </div>
        </div>

        <div className="rounded-[2rem] bg-white px-4 py-4">
          <div className="flex items-center gap-2">
            <div className="flex flex-1 items-center gap-2 rounded-[1.25rem] bg-[#f4f3ee] px-3 py-3">
              <HugeiconsIcon icon={Search01Icon} size={16} className="text-[#8ca198]" />
              <input
                type="text"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search your study library"
                className="flex-1 bg-transparent text-sm text-[#17352e] outline-none placeholder:text-[#8ca198]"
              />
              {search ? (
                <button type="button" onClick={() => setSearch("")} className="text-[#8ca198]">
                  <HugeiconsIcon icon={Cancel01Icon} size={14} />
                </button>
              ) : null}
            </div>
            <Link
              href="/dashboard/tests"
              className="inline-flex items-center gap-2 rounded-[1.25rem] bg-[#123b32] px-4 py-3 text-sm font-semibold text-white"
            >
              <HugeiconsIcon icon={Timer01Icon} size={16} />
              Timed test
            </Link>
          </div>
        </div>

        {courses === undefined ? (
          <div className="grid gap-3 md:grid-cols-2">
            {[1, 2, 3, 4].map((item) => (
              <div key={item} className="h-40 rounded-[2rem] bg-white" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="rounded-[2rem] bg-white px-5 py-14 text-center">
            <p className="text-base font-semibold text-[#17352e]">No matching lessons yet</p>
            <p className="mt-2 text-sm leading-6 text-[#587067]">
              Try another search or open the timed test area for focused practice.
            </p>
          </div>
        ) : (
          <div className="grid gap-3 md:grid-cols-2">
            {filtered.map((course) => (
              <Link
                key={course._id}
                href={`/dashboard/courses/${course._id}`}
                className="overflow-hidden rounded-[2rem] bg-white"
              >
                {course.thumbnail ? (
                  <div className="relative h-40 w-full bg-[#eef1eb]">
                    <Image src={course.thumbnail} alt={course.title} fill className="object-cover" sizes="50vw" />
                  </div>
                ) : null}
                <div className="space-y-2 px-5 py-5">
                  <p className="text-lg font-semibold leading-tight text-[#17352e]">{course.title}</p>
                  <p className="text-sm leading-6 text-[#587067]">{course.description}</p>
                  <p className="text-xs font-medium text-[#8ca198]">{course.instructorName}</p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
