"use client";

import { useEffect, useState } from "react";

import { CompanionOrb } from "#/components/shared/companion-orb";

// each lands as the last is settling. deliberately not a progress bar - we
// can't predict the finish, and a bar that stalls at 80% lies about it
const BEATS = [
  "Reading what you asked for",
  "Sketching the shape of it",
  "Breaking it into steps",
  "Choosing how to ask",
  "Writing the questions",
  "Working out the answers",
  "Checking its own maths",
  "Tidying the wording",
  "Almost there",
];

export function WorkingGlow({ on, request }: { on: boolean; request: string }) {
  const [beat, setBeat] = useState(0);

  // back to the first line whenever a new run starts, worked out during render
  const [running, setRunning] = useState(on);
  if (running !== on) {
    setRunning(on);
    setBeat(0);
  }

  useEffect(() => {
    if (!on) return;
    // slows as it goes - the last stretch is always the long one
    let n = 0;
    let timer: ReturnType<typeof setTimeout>;
    const tick = () => {
      n = Math.min(n + 1, BEATS.length - 1);
      setBeat(n);
      timer = setTimeout(tick, 2400 + n * 700);
    };
    timer = setTimeout(tick, 2400);
    return () => clearTimeout(timer);
  }, [on]);

  if (!on) return null;

  return (
    <div className="relative w-full overflow-hidden rounded-[1.75rem] bg-black/35 px-5 py-6">
      {/* three lights of different sizes and speeds drifting under the surface.
          one sweep reads as a loading bar; three reads as something alive */}
      <div className="pointer-events-none absolute inset-0" aria-hidden>
        <span className="drift drift-a absolute -top-10 left-0 size-40 rounded-full bg-primary/25 blur-3xl" />
        <span className="drift drift-b absolute -bottom-12 left-1/3 size-32 rounded-full bg-sky-400/20 blur-3xl" />
        <span className="drift drift-c absolute -top-6 right-0 size-28 rounded-full bg-fuchsia-400/15 blur-3xl" />
      </div>

      {/* a faint grid, so the lights look like they're behind something */}
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.07]"
        aria-hidden
        style={{
          backgroundImage:
            "linear-gradient(#f5f4ef 1px, transparent 1px), linear-gradient(90deg, #f5f4ef 1px, transparent 1px)",
          backgroundSize: "22px 22px",
        }}
      />

      <div className="relative flex flex-col items-center gap-4 text-center">
        <div className="orbit relative flex size-16 items-center justify-center">
          <CompanionOrb size={54} />
          <span className="spin absolute inset-0 rounded-full border-2 border-dashed border-primary/30" />
        </div>

        {/* their own words, plainly - it's the one thing they already know */}
        <p className="max-w-[22rem] text-balance text-base font-semibold text-[#f5f4ef]">
          {request}
        </p>

        <div className="flex items-center gap-2">
          <span className="flex items-end gap-0.5">
            {[0, 1, 2].map((i) => (
              <span
                key={i}
                className="dot size-1.5 rounded-full bg-primary"
                style={{ animationDelay: `${i * 0.16}s` }}
              />
            ))}
          </span>
          <p key={beat} className="beat text-sm text-[#f5f4ef]/55">
            {BEATS[beat]}
          </p>
        </div>
      </div>

      <style jsx global>{`
        @keyframes drift-a {
          0%, 100% { transform: translate(0, 0) scale(1); }
          50% { transform: translate(70px, 22px) scale(1.25); }
        }
        @keyframes drift-b {
          0%, 100% { transform: translate(0, 0) scale(1.1); }
          50% { transform: translate(-60px, -26px) scale(0.85); }
        }
        @keyframes drift-c {
          0%, 100% { transform: translate(0, 0) scale(0.9); }
          50% { transform: translate(-40px, 30px) scale(1.2); }
        }
        .drift-a { animation: drift-a 7s ease-in-out infinite; }
        .drift-b { animation: drift-b 9s ease-in-out infinite; }
        .drift-c { animation: drift-c 11s ease-in-out infinite; }
        @keyframes orbit-spin { to { transform: rotate(360deg); } }
        .spin { animation: orbit-spin 14s linear infinite; }
        @keyframes dot-bob {
          0%, 100% { transform: translateY(0); opacity: 0.35; }
          50% { transform: translateY(-4px); opacity: 1; }
        }
        .dot { animation: dot-bob 1.2s ease-in-out infinite; }
        @keyframes beat-in {
          from { opacity: 0; transform: translateY(5px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .beat { animation: beat-in 0.45s ease-out; }
        @media (prefers-reduced-motion: reduce) {
          .drift-a, .drift-b, .drift-c, .spin, .dot, .beat { animation: none; }
        }
      `}</style>
    </div>
  );
}
