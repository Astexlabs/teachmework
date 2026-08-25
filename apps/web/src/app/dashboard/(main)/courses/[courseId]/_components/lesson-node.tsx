"use client";

import {
  HelpCircleIcon,
  Medal01Icon,
  Note01Icon,
  Tick02Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";

import { courseIcon } from "#/lib/course-icons";
import { Id } from "#/server/convex/_generated/dataModel";

// the zig-zag: start, middle, end, middle - a four-step cycle reads as a trail
// where a two-step left/right reads as a zip
const JUSTIFY = [
  "justify-start",
  "justify-center",
  "justify-end",
  "justify-center",
];

type Lesson = {
  _id: Id<"learningLessons">;
  title: string;
  kind: "lesson" | "quiz" | "review" | "test";
  done: boolean;
};

function iconFor(kind: Lesson["kind"], pathIcon: string) {
  if (kind === "review") return Medal01Icon;
  if (kind === "quiz") return HelpCircleIcon;
  if (kind === "test") return Note01Icon;
  return courseIcon(pathIcon);
}

export function LessonNode({
  lesson,
  at,
  selected,
  active,
  pathIcon,
  hold,
  onPick,
}: {
  lesson: Lesson;
  /** position along the whole trail, which is what sets the zig-zag */
  at: number;
  selected: boolean;
  active: boolean;
  pathIcon: string;
  hold: (el: HTMLElement | null) => void;
  onPick: () => void;
}) {
  return (
    <button
      ref={hold}
      data-lesson-id={lesson._id}
      type="button"
      onClick={onPick}
      className={`flex w-full max-w-sm items-center gap-5 py-4 ${JUSTIFY[at % JUSTIFY.length]}`}
    >
      <div
        className={`flex size-20 shrink-0 items-center justify-center rounded-full border-4 border-b-[10px] transition-all perspective-dramatic ${
          lesson.done
            ? "border-primary/60 bg-primary text-[#141412] shadow-[0_0_24px_4px_rgba(163,230,53,0.35)]"
            : selected
              ? "border-blue-600 bg-white/10 text-white ring ring-blue-500 shadow-[0_0_52px_8px_rgba(96,140,255,0.45)]"
              : active
                ? "border-primary bg-white/10 text-primary"
                : "bg-white/5 text-[#f5f4ef]/40"
        }`}
      >
        <HugeiconsIcon
          icon={lesson.done ? Tick02Icon : iconFor(lesson.kind, pathIcon)}
          size={28}
          strokeWidth={2.2}
        />
      </div>
      <span
        className={`max-w-[120px] text-left text-sm font-medium ${
          selected
            ? "text-white"
            : active
              ? "text-[#f5f4ef]"
              : lesson.done
                ? "text-[#f5f4ef]/70"
                : "text-muted-foreground"
        }`}
      >
        {lesson.title}
      </span>
    </button>
  );
}
