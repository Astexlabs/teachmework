"use client";

import { useQuery } from "convex/react";
import { api } from "@/server/convex/_generated/api";
import { Id } from "@/server/convex/_generated/dataModel";
import Link from "next/link";
import Image from "next/image";
import { use } from "react";
import { UserButton, Show, SignInButton } from "@clerk/nextjs";
import { ArrowLeft02Icon, ArrowRight01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";

export default function CoursePage({ params }: { params: Promise<{ courseId: string }> }) {
  const { courseId } = use(params);
  const course = useQuery(api.courses.get, { id: courseId as Id<"courses"> });
  const lessons = useQuery(api.courses.lessons, { courseId: courseId as Id<"courses"> });

  if (course === undefined) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-8 h-8 rounded-full border-2 border-zinc-200 border-t-zinc-900 animate-spin" />
      </div>
    );
  }

  if (!course) return <div className="p-4 text-zinc-400">course not found</div>;

  const sorted = (lessons ?? []).slice().sort((a, b) => a.order - b.order);

  return (
    <div className="flex flex-col min-h-full">
      <header className="sticky top-0 z-10 bg-white/80 backdrop-blur px-4 py-3 flex items-center justify-between">
        <Link href="/dashboard" className="flex items-center gap-2 text-sm text-zinc-600">
          <HugeiconsIcon icon={ArrowLeft02Icon} size={18} />
          back
        </Link>
        <Show when="signed-out">
          <SignInButton mode="modal">
            <button className="text-sm font-medium bg-zinc-900 text-white px-4 py-1.5 rounded-full">
              sign in
            </button>
          </SignInButton>
        </Show>
        <Show when="signed-in">
          <UserButton />
        </Show>
      </header>

      <div className="max-w-lg mx-auto w-full flex-1">
        {course.thumbnail && (
          <div className="relative h-48 w-full">
            <Image src={course.thumbnail} alt={course.title} fill className="object-cover" sizes="512px" />
            <div className="absolute inset-0 bg-linear-to-t from-black/60 to-transparent" />
          </div>
        )}

        <div className="px-4 pt-4 pb-4">
          <h1 className="text-xl font-bold text-zinc-900">{course.title}</h1>
          <p className="text-sm text-zinc-500 mt-1">{course.description}</p>
          <p className="text-xs text-zinc-400 mt-1">by {course.instructorName}</p>
        </div>

        <div className="px-4 pb-20">
          <h2 className="text-xs font-semibold text-zinc-400 uppercase mb-3">lessons</h2>
          <div className="space-y-2">
            {sorted.map((lesson, i) => (
              <Link key={lesson._id} href={`/dashboard/courses/${courseId}/lessons/${lesson._id}`}>
                <div className="flex items-center gap-4 p-4 rounded-2xl bg-white active:scale-[0.98] transition-transform">
                  <span className="text-xs font-mono text-zinc-400 w-5 text-center">{i + 1}</span>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-zinc-900 text-sm truncate">{lesson.title}</p>
                    {lesson.description && (
                      <p className="text-xs text-zinc-400 truncate mt-0.5">{lesson.description}</p>
                    )}
                  </div>
                  <HugeiconsIcon icon={ArrowRight01Icon} size={16} className="text-zinc-300 shrink-0" />
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
