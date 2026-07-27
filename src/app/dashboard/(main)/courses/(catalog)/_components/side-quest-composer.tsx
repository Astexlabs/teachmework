"use client";

import { useAction } from "convex/react";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { CompanionOrb } from "#/components/shared/companion-orb";
import { api } from "#/server/convex/_generated/api";

export function SideQuestComposer() {
  const generateLesson = useAction(api.lessonGen.generateLesson);
  const router = useRouter();

  const [want, setWant] = useState("");
  const [building, setBuilding] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const build = async () => {
    const request = want.trim();
    if (!request || building) return;

    setBuilding(true);
    setErr(null);
    try {
      const out = await generateLesson({ request });
      if (out.lessonId && out.courseSlug) {
        setWant("");
        router.push(`/courses/${out.courseSlug}/lessons/${out.lessonId}`);
        return;
      }
      setErr(out.problem ?? "couldn't build that one");
    } catch (e) {
      setErr(e instanceof Error ? e.message : "couldn't build that one");
    } finally {
      setBuilding(false);
    }
  };

  return (
    <section className="mx-auto w-full max-w-lg px-5 pt-4">
      <div className="rounded-[1.75rem] bg-white/6 p-4">
        <div className="flex items-center gap-3">
          <CompanionOrb size={64} />
          <p className="text-[#f5f4ef]/70">
            Want to learn something we haven&apos;t covered?
          </p>
        </div>

        <div className="mt-3 flex items-end gap-2 rounded-[1.25rem] bg-black/25 p-2">
          <textarea
            value={want}
            onChange={(e) => setWant(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                void build();
              }
            }}
            placeholder="Teach me long division"
            rows={1}
            disabled={building}
            className="max-h-24 min-h-10 flex-1 resize-none bg-transparent px-3 py-2 text-[#f5f4ef] outline-none placeholder:text-[#f5f4ef]/35"
          />
          <button
            type="button"
            onClick={() => void build()}
            disabled={!want.trim() || building}
            className="rounded-full bg-primary px-5 py-2.5 font-semibold text-[#141412] disabled:bg-white/10 disabled:text-[#f5f4ef]/40"
          >
            {building ? "Making…" : "Make it"}
          </button>
        </div>

        {building && (
          <p className="mt-3 text-sm text-[#f5f4ef]/45">
            Writing your lesson — this takes a few seconds.
          </p>
        )}
        {err && <p className="mt-3 text-sm text-red-400">{err}</p>}
      </div>
    </section>
  );
}
