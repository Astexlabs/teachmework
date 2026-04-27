"use client";

import { useQuery } from "convex/react";
import { api } from "@/server/convex/_generated/api";
import { SignInButton, UserButton, Show } from "@clerk/nextjs";
import Link from "next/link";
import Image from "next/image";
import { useState, useMemo } from "react";
import { Search01Icon, Cancel01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";

type Cols = 1 | 2 | 3 | 4;

const colClasses: Record<Cols, string> = {
  1: "grid-cols-1",
  2: "grid-cols-2",
  3: "grid-cols-3",
  4: "grid-cols-4",
};

const imgHeights: Record<Cols, string> = {
  1: "h-36",
  2: "h-28",
  3: "h-20",
  4: "h-16",
};

export default function Home() {
  const courses = useQuery(api.courses.list);
  const [search, setSearch] = useState("");
  const [cols, setCols] = useState<Cols>(1);

  const filtered = useMemo(() => {
    if (!courses) return [];
    const q = search.toLowerCase();
    if (!q) return courses;
    return courses.filter(
      (c) =>
        c.title.toLowerCase().includes(q) ||
        c.description.toLowerCase().includes(q) ||
        c.instructorName.toLowerCase().includes(q)
    );
  }, [courses, search]);

  return (
    <div className="flex flex-col min-h-full">
      <header className="sticky top-0 z-10 bg-zinc-50/80 backdrop-blur px-4 py-3 flex items-center justify-between">
        <div>
          <h1 className="text-lg font-bold text-zinc-900">courses</h1>
          <p className="text-xs text-zinc-400">no dulling, pick one and enter</p>
        </div>
        <div className="flex items-center gap-3">
          <Show when="signed-out">
            <SignInButton mode="modal">
              <button className="text-sm font-medium bg-zinc-900 text-white px-4 py-1.5 rounded-full">
                enter
              </button>
            </SignInButton>
          </Show>
          <Show when="signed-in">
            <UserButton />
          </Show>
        </div>
      </header>

      <main className="flex-1 px-4 pt-4 pb-6 max-w-2xl mx-auto w-full">
        <div className="flex items-center gap-2 mb-5">
          <div className="flex items-center flex-1 gap-2 bg-white rounded-xl px-3 py-2.5">
            <HugeiconsIcon icon={Search01Icon} size={15} className="text-zinc-400 shrink-0" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="search wetin you want learn..."
              className="flex-1 text-sm outline-none bg-transparent placeholder:text-zinc-400"
            />
            {search && (
              <button onClick={() => setSearch("")} className="text-zinc-400 shrink-0">
                <HugeiconsIcon icon={Cancel01Icon} size={14} />
              </button>
            )}
          </div>

          <div className="flex items-center gap-0.5 bg-white rounded-xl p-1 shrink-0">
            {([1, 2, 3, 4] as Cols[]).map((n) => (
              <button
                key={n}
                onClick={() => setCols(n)}
                className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs font-semibold transition-colors ${
                  cols === n ? "bg-zinc-900 text-white" : "text-zinc-400 hover:text-zinc-700"
                }`}
              >
                {n}
              </button>
            ))}
          </div>
        </div>

        {courses === undefined ? (
          <div className={`grid ${colClasses[cols]} gap-3`}>
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className={`${imgHeights[cols]} rounded-2xl bg-zinc-200 animate-pulse`} />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="py-20 text-center">
            <p className="text-zinc-500 font-medium">
              {search ? `omo, nothing for "${search}"` : "no courses dey here yet"}
            </p>
            {search && (
              <button onClick={() => setSearch("")} className="text-xs text-zinc-400 mt-2 underline">
                clear search
              </button>
            )}
          </div>
        ) : (
          <div className={`grid ${colClasses[cols]} gap-3`}>
            {filtered.map((course) => (
              <Link key={course._id} href={`/courses/${course._id}`}>
                <div className="rounded-2xl overflow-hidden bg-white active:scale-[0.98] transition-transform h-full">
                  {course.thumbnail && (
                    <div className={`relative ${imgHeights[cols]} w-full`}>
                      <Image
                        src={course.thumbnail}
                        alt={course.title}
                        fill
                        className="object-cover"
                        sizes="(max-width: 768px) 50vw, 25vw"
                      />
                    </div>
                  )}
                  <div className={cols >= 3 ? "p-2" : "p-3"}>
                    <h2
                      className={`font-semibold text-zinc-900 leading-tight ${
                        cols >= 3 ? "text-[11px] line-clamp-2" : "text-sm"
                      }`}
                    >
                      {course.title}
                    </h2>
                    {cols <= 2 && (
                      <p className="text-xs text-zinc-500 mt-1 line-clamp-2">{course.description}</p>
                    )}
                    <p className={`text-zinc-400 mt-1 truncate ${cols >= 3 ? "text-[10px]" : "text-xs"}`}>
                      {cols >= 3 ? course.instructorName.split(" ")[0] : `by ${course.instructorName}`}
                    </p>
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
