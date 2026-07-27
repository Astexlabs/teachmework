"use client";

import { HugeiconsIcon } from "@hugeicons/react";
import { useEffect, useRef } from "react";

import { courseIcon } from "#/lib/course-icons";
import { Doc, Id } from "#/server/convex/_generated/dataModel";

export function LearningPathStrip({
  paths,
  activePathId,
  onSelect,
}: {
  paths: Doc<"learningPaths">[];
  activePathId: Id<"learningPaths"> | null;
  onSelect: (id: Id<"learningPaths">) => void;
}) {
  const tabRefs = useRef(new Map<string, HTMLButtonElement>());

  useEffect(() => {
    if (!activePathId) return;
    tabRefs.current.get(activePathId)?.scrollIntoView({
      behavior: "smooth",
      inline: "center",
      block: "nearest",
    });
  }, [activePathId]);

  return (
    <>
      {/* fades page content into the strip instead of a hard edge */}
      <div className="pointer-events-none fixed inset-x-0 top-0 z-40 h-40 backdrop-blur-2xl mask-[linear-gradient(to_bottom,black,black,black,transparent)] md:hidden" />

      <div className="sticky top-0 z-50 flex gap-5 overflow-x-auto px-4 py-3 lg:hidden no-scrollbar ">
        {paths.map((path, index) => {
          const active = path._id === activePathId;
          return (
            <button
              key={path._id}
              type="button"
              ref={(el) => {
                if (el) tabRefs.current.set(path._id, el);
                else tabRefs.current.delete(path._id);
              }}
              onClick={() => onSelect(path._id)}
              className="flex shrink-0 flex-col items-center gap-1.5"
            >
              <div
                className={`flex h-16 w-22 border-b-4 items-center justify-center relative rounded-2xl border-2 transition-colors ${
                  active
                    ? "border-yellow-500/40 bg-yellow-500/10"
                    : "border-white/10 bg-white/5"
                }`}
              >
                {index < paths.length - 1 && (
                  <div className="w-4 h-0.5 bg-white/15 absolute -right-5 top-1/2 -translate-y-1/2" />
                )}
                <HugeiconsIcon
                  icon={courseIcon(path.icon)}
                  size={28}
                  className={`text-[${path.tint}}]`}
                />
              </div>
              <span
                className={`max-w-20 truncate text-xs font-medium ${active ? "text-white" : "text-white/50"}`}
              >
                {path.title}
              </span>
              <span
                className={`h-1 w-6 rounded-full ${active ? "bg-yellow-500/20" : "bg-transparent"}`}
              />
            </button>
          );
        })}
      </div>
    </>
  );
}
