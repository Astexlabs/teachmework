"use client";

import { useQuery } from "convex/react";
import { useEffect, useRef, useState } from "react";

import { api } from "#/server/convex/_generated/api";
import { Id } from "#/server/convex/_generated/dataModel";
import { LearningPathSection } from "./learning-path-section";
import { LearningPathStrip } from "./learning-path-strip";
import { SideQuestComposer } from "./side-quest-composer";
import { SideQuestList } from "./side-quest-list";

export default function DashboardCourses() {
  const paths = useQuery(api.learning.paths, {});
  const [activePathId, setActivePathId] = useState<Id<"learningPaths"> | null>(
    null,
  );
  const sectionRefs = useRef(new Map<string, HTMLElement>());

  useEffect(() => {
    if (!paths || paths.length === 0) return;
    const observer = new IntersectionObserver(
      (entries) => {
        const mostVisible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (mostVisible) {
          setActivePathId(
            mostVisible.target.getAttribute(
              "data-path-id",
            ) as Id<"learningPaths">,
          );
        }
      },
      { rootMargin: "-15% 0px -70% 0px", threshold: [0, 0.25, 0.5, 0.75, 1] },
    );
    for (const el of sectionRefs.current.values()) observer.observe(el);
    return () => observer.disconnect();
  }, [paths]);

  const scrollToPath = (id: Id<"learningPaths">) => {
    sectionRefs.current
      .get(id)
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div className="min-h-screen bg-[#141412] text-[#f5f4ef] ">
      <div className="w-full h-64 bg-linear-to-b from-background/5 fixed" />

      {paths === undefined ? (
        <div className="flex justify-center pt-16">
          <div className="size-8 animate-spin rounded-full border-2 border-white/20 border-t-white" />
        </div>
      ) : (
        <>
          <LearningPathStrip
            paths={paths}
            activePathId={activePathId}
            onSelect={scrollToPath}
          />

          {/* same container as the sections below, so the title lines up with
              the path icons rather than sitting off on its own */}
          <div className="mx-auto hidden w-full max-w-6xl px-10 pt-8 lg:block">
            <h1 className="text-3xl font-bold">Learning Paths</h1>
            <p className="mt-1 text-sm text-[#f5f4ef]/50">
              Step-by-step paths to mastery
            </p>
          </div>

          <SideQuestComposer />
          <SideQuestList />

          <div className="flex flex-col gap-10 pt-10">
            {paths.map((path) => (
              <LearningPathSection
                key={path._id}
                path={path}
                sectionRef={(el) => {
                  if (el) sectionRefs.current.set(path._id, el);
                  else sectionRefs.current.delete(path._id);
                }}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
