"use client";

import { useAction } from "convex/react";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { CompanionOrb } from "#/components/shared/companion-orb";
import { MODELS, ModelSwitch } from "#/components/shared/model-switch";
import { WorkingGlow } from "#/components/shared/working-glow";
import { api } from "#/server/convex/_generated/api";
import { ChevronDown } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";

export function SideQuestComposer() {
  const generateLesson = useAction(api.lessonGen.generateLesson);
  const router = useRouter();

  const [want, setWant] = useState("");
  const [model, setModel] = useState(MODELS[0].id);
  const [building, setBuilding] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const build = async () => {
    const request = want.trim();
    if (!request || building) return;

    setBuilding(true);
    setErr(null);
    try {
      const out = await generateLesson({ request, model });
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
    <section className="mx-auto w-full max-w-xl px-5 pt-4 ">
      <div className="rounded-[2rem] bg-white/5 p-4 border-2 [50dvh] justify-center items-center flex-col place-items-center">
        <div className="flex items-center gap-3 flex-col">
          <CompanionOrb size={100} />
          <p className="shimmer text-sm text-muted-foreground font-medium">
            Try something different
          </p>
        </div>

        <div className="mt-3 flex items-center gap-2 w-full rounded-[1.25rem] bg-black/25 p-2 border-2 border-border/80">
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
            className="min-h-10 flex-1 resize-none bg-transparent px-3 py-2 text-[#f5f4ef] outline-none placeholder:text-[#f5f4ef]/35"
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

        <ModelSwitch value={model} onPick={setModel} disabled={building} />

        <WorkingGlow on={building} />
        {err && <p className="mt-3 text-sm text-red-400">{err}</p>}
      </div>
      <div className="w-full justify-center flex flex-col items-center pt-4">
        {[0, 1].map((i) => (
          <HugeiconsIcon
            key={i}
            icon={ChevronDown}
            strokeWidth={2.6}
            className={`size-${i / 0.2} animate-float-chevron text-muted-foreground/60 -mt-${i * 4}`}
            style={{
              animationDelay: `${i * 0.15}s`,
            }}
          />
        ))}
      </div>
      <style jsx global>{`
        @keyframes float-chevron {
          0%,
          100% {
            transform: translateY(0);
          }
          50% {
            transform: translateY(10px);
          }
        }
        .animate-float-chevron {
          animation: float-chevron 3s ease-in-out infinite;
        }
      `}</style>
    </section>
  );
}
