"use client";

import { MathText } from "#/components/shared/math-text";

export function LessonVerdictBar({
  correct,
  xp,
  explanation,
  showWhy,
  onWhy,
  onAsk,
  onNext,
  nextLabel,
  busy,
}: {
  correct: boolean;
  xp: number;
  explanation: string | null;
  showWhy: boolean;
  onWhy: () => void;
  onAsk: () => void;
  onNext: () => void;
  nextLabel: string;
  busy: boolean;
}) {
  return (
    <div
      className={`fixed inset-x-0 bottom-0 z-40 ${
        correct ? "bg-primary/15" : "bg-red-500/15"
      } backdrop-blur-xl`}
    >
      <div className="mx-auto w-full max-w-lg px-4 pb-6 pt-5">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-baseline gap-3">
            <p
              className={`text-2xl font-bold ${
                correct ? "text-primary" : "text-red-400"
              }`}
            >
              {correct ? "Correct!" : "Not quite"}
            </p>
            {correct && xp > 0 && (
              <span className="font-bold text-primary">+{xp} XP</span>
            )}
          </div>

          {/* a miss goes to Lyra, who has to draw it out of them; a correct
              answer just reveals the note that was already written */}
          {!correct ? (
            <button
              type="button"
              onClick={onAsk}
              className="shrink-0 rounded-full bg-white/10 px-5 py-2.5 text-sm font-semibold hover:bg-white/15"
            >
              Why?
            </button>
          ) : (
            explanation &&
            !showWhy && (
              <button
                type="button"
                onClick={onWhy}
                className="shrink-0 rounded-full bg-white/10 px-5 py-2.5 text-sm font-semibold hover:bg-white/15"
              >
                Why?
              </button>
            )
          )}
        </div>

        {showWhy && explanation && (
          <MathText className="mt-3 block text-sm leading-relaxed text-[#f5f4ef]/70">
            {explanation}
          </MathText>
        )}

        <button
          type="button"
          onClick={onNext}
          disabled={busy}
          className={`mt-4 w-full rounded-full border-b-4 border-black/25 py-4 font-bold text-[#141412] transition-opacity disabled:opacity-60 ${
            correct ? "bg-primary" : "bg-[#f5f4ef]"
          }`}
        >
          {nextLabel}
        </button>
      </div>
    </div>
  );
}
