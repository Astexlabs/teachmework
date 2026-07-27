"use client";

import { useEffect, useState } from "react";

// each one lands as the last is settling, so the read is "still going" rather
// than a progress bar promising a finish it can't predict
const BEATS = [
  "Reading what you asked for",
  "Sketching the first idea",
  "Breaking it into steps",
  "Writing the questions",
  "Working out the answers",
  "Checking its own maths",
  "Tidying the wording",
  "Nearly there",
];

export function WorkingGlow({ on }: { on: boolean }) {
  const [beat, setBeat] = useState(0);

  // back to the first line whenever a new run starts, worked out during render
  const [running, setRunning] = useState(on);
  if (running !== on) {
    setRunning(on);
    setBeat(0);
  }

  useEffect(() => {
    if (!on) return;
    // slows down as it goes - the last stretch is always the long one
    let n = 0;
    let timer: ReturnType<typeof setTimeout>;
    const tick = () => {
      n = Math.min(n + 1, BEATS.length - 1);
      setBeat(n);
      timer = setTimeout(tick, 2200 + n * 600);
    };
    timer = setTimeout(tick, 2200);
    return () => clearTimeout(timer);
  }, [on]);

  if (!on) return null;

  return (
    <div className="relative mt-4 w-full overflow-hidden rounded-2xl bg-black/30 px-4 py-4">
      {/* a light sweeping under the surface - the thing actually reading as work */}
      <div className="pointer-events-none absolute inset-0 opacity-70">
        <div className="working-sweep absolute -inset-y-8 -left-1/3 w-1/3 bg-[radial-gradient(ellipse_at_center,var(--color-primary)_0%,transparent_70%)] blur-2xl" />
      </div>

      <div className="relative flex items-center gap-3">
        <div className="flex shrink-0 items-end gap-1">
          {[0, 1, 2, 3].map((i) => (
            <span
              key={i}
              className="working-bar w-1 rounded-full bg-primary"
              style={{ animationDelay: `${i * 0.14}s` }}
            />
          ))}
        </div>

        <p key={beat} className="working-beat text-sm font-medium text-[#f5f4ef]/70">
          {BEATS[beat]}
        </p>
      </div>

      <style jsx global>{`
        @keyframes working-sweep {
          0% {
            transform: translateX(0);
          }
          100% {
            transform: translateX(400%);
          }
        }
        .working-sweep {
          animation: working-sweep 2.6s ease-in-out infinite;
        }
        @keyframes working-bar {
          0%,
          100% {
            height: 0.35rem;
            opacity: 0.35;
          }
          50% {
            height: 1.15rem;
            opacity: 1;
          }
        }
        .working-bar {
          height: 0.35rem;
          animation: working-bar 1.1s ease-in-out infinite;
        }
        @keyframes working-beat {
          from {
            opacity: 0;
            transform: translateY(4px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .working-beat {
          animation: working-beat 0.4s ease-out;
        }
        @media (prefers-reduced-motion: reduce) {
          .working-sweep,
          .working-bar,
          .working-beat {
            animation: none;
          }
        }
      `}</style>
    </div>
  );
}
