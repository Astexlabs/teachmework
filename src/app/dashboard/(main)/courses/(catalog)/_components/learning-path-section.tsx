import { HugeiconsIcon } from "@hugeicons/react";

import { courseIcon } from "#/lib/course-icons";
import { Doc } from "#/server/convex/_generated/dataModel";
import Link from "next/link";

type LearningPathWithCourses = Doc<"learningPaths"> & {
  courses: Doc<"learningCourses">[];
};

export function LearningPathSection({
  path,
  sectionRef,
}: {
  path: LearningPathWithCourses;
  sectionRef: (el: HTMLElement | null) => void;
}) {
  return (
    <section ref={sectionRef} data-path-id={path._id} className="scroll-mt-20 pb-16 border-dashed border-b border-white/5">
      {/* mobile banner */}

      <div className="flex items-center justify-between gap-4  px-6 pb-6 pt-2 lg:hidden">
        <div>
          <h2 className="text-2xl font-semibold">{path.title}</h2>
          <p className="mt-1 text-sm text-white/40 max-w-xs">
            {path.description}
          </p>
        </div>
        <div className="size-20 rounded-3xl bg-primary/5 flex items-center justify-center">
          <HugeiconsIcon
            icon={courseIcon(path.icon)}
            size={48}
            strokeWidth={1.5}
            className="shrink-0 text-primary"
          />
        </div>
      </div>

      {/* desktop header row */}
      <div className="hidden items-center gap-4 border-b border-white/10 px-6 pb-4 lg:flex lg:px-12">
        <div
          className="flex size-14 items-center justify-center rounded-3xl"
          style={{ backgroundColor: path.tint }}
        >
          <HugeiconsIcon
            icon={courseIcon(path.icon)}
            size={28}
            strokeWidth={1.5}
            className="text-[#141412]"
          />
        </div>
        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-white/40">
            {path.level}
          </p>
          <h2 className="text-xl font-bold">{path.title}</h2>
        </div>
        <p className="ml-auto max-w-sm text-right text-sm text-white/40">
          {path.description}
        </p>
      </div>

      <div className="mt-4 flex flex-col items-center px-4 lg:hidden">
        {path.courses.map((course, i) => (
          <Link
            href={`/courses/${course.slug}`}
            key={course._id}
            className="flex w-full flex-col items-center"
          >
            {i > 0 && <div className="h-4 w-0.5 bg-white/15" />}
            <div className="flex w-full items-center gap-4 rounded-4xl border-2 border-b-6 border-white/10 p-4 hover:bg-white/5 duration-150 transition-all cursor-pointer hover:scale-[0.99] will-change-transform active:outline-2 outline-white/10">
              <div className="flex size-14 shrink-0 items-center justify-center rounded-xl bg-white/5">
                <HugeiconsIcon
                  icon={courseIcon(path.icon)}
                  size={26}
                  strokeWidth={1.5}
                  className="text-blue-400"
                />
              </div>
              <span className="font-medium">{course.title}</span>
              {course.isNew && (
                <span className="ml-auto shrink-0 rounded-full bg-emerald-500 px-2 py-0.5 text-[10px] font-bold text-black">
                  NEW
                </span>
              )}
            </div>
          </Link>
        ))}
      </div>

      {/* desktop: horizontal course row */}
      <div className="mt-4 hidden gap-3 overflow-x-auto px-6 pb-2 lg:flex lg:px-12">
        {path.courses.map((course) => (
          <div
            key={course._id}
            className="relative flex w-32 shrink-0 flex-col items-center gap-2 rounded-2xl border border-white/10 p-4"
          >
            {course.isNew && (
              <span className="absolute -top-2 right-2 rounded-full bg-emerald-500 px-2 py-0.5 text-[10px] font-bold text-black">
                NEW
              </span>
            )}
            <div
              className="flex size-16 items-center justify-center rounded-xl"
              style={{ backgroundColor: path.tint }}
            >
              <HugeiconsIcon
                icon={courseIcon(path.icon)}
                size={28}
                strokeWidth={1.5}
                className="text-[#141412]"
              />
            </div>
            <span className="text-center text-sm">{course.title}</span>
          </div>
        ))}
      </div>
    </section>
  );
}
