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
    <section
      ref={sectionRef}
      data-path-id={path._id}
      className="scroll-mt-20 pb-16 border-dashed border-b border-white/5"
    >
      {/* mobile banner */}

      <div className="flex items-center justify-between gap-4  px-8 pt-2 lg:hidden">
        <div>
          <h2 className="text-xl font-semibold">{path.title}</h2>
          {/* <p className="mt-1 text-sm text-white/40 max-w-xs">
            {path.description}
          </p> */}
        </div>
        <div className="size-12 rounded-2xl border-2 border-primary/10 border-b-4 bg-primary/5 flex items-center justify-center">
          <HugeiconsIcon
            icon={courseIcon(path.icon)}
            size={24}
            strokeWidth={1.5}
            className="shrink-0 text-primary"
          />
        </div>
      </div>


      <div className="mt-4 flex flex-col items-center px-4 lg:hidden">
        {path.courses.map((course, i) => (
          <Link
            href={`/courses/${course.slug}`}
            key={course._id}
            className="flex w-full flex-col items-center"
          >
            {i > 0 && <div className="h-3 w-0.5 border border-dashed my-0.5" />}
            <div className="flex w-full items-center gap-4 rounded-4xl border-2 border-b-6 border-white/10 p-4 hover:bg-white/5 duration-150 transition-all cursor-pointer hover:scale-[0.99] will-change-transform active:outline-2 outline-white/10">
              <div className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-blue-300/5">
                <HugeiconsIcon
                  icon={courseIcon(path.icon)}
                  size={26}
                  strokeWidth={2.2}
                  className="text-blue-500"
                />
              </div>
              <span className="font-medium">{course.title}</span>
              {course.isNew && (
                <span className="ml-auto shrink-0 rounded-full bg-green-500 px-2 py-0.5 text-[10px] font-bold text-black">
                  NEW
                </span>
              )}
            </div>
          </Link>
        ))}
      </div>

      {/* desktop: header, then the courses held in one panel */}
      <div className="mx-auto hidden w-full max-w-6xl px-10 lg:block">
        <div className="flex items-start gap-5">
          <div
            className="flex size-14 shrink-0 items-center justify-center rounded-3xl"
            style={{ backgroundColor: path.tint }}
          >
            <HugeiconsIcon
              icon={courseIcon(path.icon)}
              size={28}
              strokeWidth={1.8}
              className="text-[#141412]"
            />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase text-white/40">
              {path.level}
            </p>
            <h2 className="text-2xl font-bold">{path.title}</h2>
            <p className="mt-1 max-w-2xl text-sm text-white/45">
              {path.description}
            </p>
          </div>
        </div>

        <div className="mt-6 overflow-x-auto rounded-3xl bg-white/[0.03] p-6">
          <div className="flex">
            {path.courses.map((course, i) => (
              <div key={course._id} className="flex shrink-0 items-start">
                {/* the run of tiles reads as one path rather than six cards */}
                {i > 0 && <div className="mt-14 h-px w-6 shrink-0 bg-white/10" />}
                <Link
                  href={`/courses/${course.slug}`}
                  className="group flex w-36 shrink-0 flex-col items-center gap-3"
                >
                  <div className="relative flex size-28 items-center justify-center rounded-2xl border-2 border-b-4 border-white/10 bg-white/[0.04] transition-all duration-150 group-hover:-translate-y-0.5 group-hover:border-white/25 group-hover:bg-white/[0.07]">
                    {course.isNew && (
                      <span className="absolute -top-2.5 right-2 rounded-full bg-emerald-500 px-2 py-0.5 text-[10px] font-bold text-black">
                        NEW
                      </span>
                    )}
                    <div
                      className="flex size-16 items-center justify-center rounded-2xl"
                      style={{ backgroundColor: path.tint }}
                    >
                      <HugeiconsIcon
                        icon={courseIcon(path.icon)}
                        size={30}
                        strokeWidth={2.2}
                        className="text-[#141412]"
                      />
                    </div>
                  </div>
                  <span className="text-center text-sm text-white/70 transition-colors group-hover:text-white">
                    {course.title}
                  </span>
                </Link>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
