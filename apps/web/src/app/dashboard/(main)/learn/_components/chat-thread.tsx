"use client";

import { useMutation, useQuery } from "convex/react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";

import { CompanionOrb } from "#/components/shared/companion-orb";
import { FunctionPlot } from "#/components/shared/function-plot";
import { MathBlock } from "#/components/shared/math-block";
import { MathText } from "#/components/shared/math-text";
import { WidgetView } from "#/components/shared/widget-view";
import { Bubble, BubbleContent } from "#/components/ui/bubble";
import { previewText, splitBlocks } from "@teachmework/core/lessons/rich-text";
import { emptyResponse, isAnswered, type SlideResponse } from "@teachmework/core/lessons/schema";
import { play } from "#/lib/sound";
import { api } from "@teachmework/backend/api";
import { Id } from "@teachmework/backend/data-model";

const rise = {
  initial: { opacity: 0, y: 10, scale: 0.98 },
  animate: { opacity: 1, y: 0, scale: 1 },
  transition: { type: "spring" as const, stiffness: 520, damping: 40 },
};

export function ChatThread({
  chatId,
  turn,
  onAnswered,
}: {
  chatId: Id<"learningChats">;
  /** bumped every time something is sent, so a new wait can be told from the old */
  turn: number;
  onAnswered: () => void;
}) {
  const chat = useQuery(api.chat.one, { chatId });
  const answer = useMutation(api.chat.answer);
  const [res, setRes] = useState<SlideResponse | null>(null);
  const [sending, setSending] = useState(false);

  const live = chat?.pending ?? null;
  const lines = chat?.transcript.length ?? 0;

  // the reply is the thing we're waiting for, so waiting ends when the
  // transcript grows past where it was when we sent
  const [mark, setMark] = useState({ turn, lines });
  if (mark.turn !== turn) setMark({ turn, lines });
  const thinking = mark.turn === turn && lines <= mark.lines;

  // fresh slate whenever the question changes, worked out during render
  const [asked, setAsked] = useState<string | null>(null);
  const key = live?.prompt ?? null;
  if (key !== asked) {
    setAsked(key);
    setRes(live ? emptyResponse(live.widget) : null);
  }

  if (!chat) return null;

  const send = async () => {
    if (!res || sending) return;
    setSending(true);
    play("select");
    try {
      await answer({ chatId, response: res });
      onAnswered();
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="flex flex-col gap-4 pb-4">
      <AnimatePresence initial={false}>
        {chat.transcript.map((line, i) =>
          line.from === "you" ? (
            <motion.div key={`${i}-you`} {...rise} className="flex justify-end">
              <Bubble
                variant="tinted"
                align="end"
                className="text-base font-semibold"
              >
                <BubbleContent className="rounded-xl border-2 border-primary/20">
                  <MathText>{previewText(line.text)}</MathText>
                </BubbleContent>
              </Bubble>
            </motion.div>
          ) : (
            <motion.div
              key={`${i}-them`}
              {...rise}
              className="flex items-start gap-2.5"
            >
              <CompanionOrb size={26} className="mt-0.5 shrink-0" />
              <div className="flex min-w-0 flex-1 flex-col gap-2 pt-0.5">
                {splitBlocks(line.text).map((b, j) =>
                  b.kind === "math" ? (
                    <MathBlock key={j} tex={b.tex} />
                  ) : (
                    <p key={j} className="leading-relaxed text-[#f5f4ef]/85">
                      {b.text}
                    </p>
                  ),
                )}
              </div>
            </motion.div>
          ),
        )}
      </AnimatePresence>

      {thinking && (
        <motion.div {...rise} className="flex items-center gap-2.5">
          <CompanionOrb size={26} className="shrink-0" />
          <span className="flex items-center gap-1 rounded-full bg-white/5 px-3 py-2.5">
            {[0, 1, 2].map((i) => (
              <span
                key={i}
                className="think size-1.5 rounded-full bg-[#f5f4ef]/50"
                style={{ animationDelay: `${i * 0.16}s` }}
              />
            ))}
          </span>
        </motion.div>
      )}

      {live && res && (
        <motion.div {...rise} className="flex flex-col gap-3 pt-1">
          {live.figure?.kind === "plot" && (
            <div className="flex justify-center">
              <FunctionPlot plot={live.figure} />
            </div>
          )}
          <WidgetView
            widget={live.widget}
            res={res}
            locked={sending}
            onChange={setRes}
          />
          <button
            type="button"
            onClick={() => void send()}
            disabled={!isAnswered(res) || sending}
            className="self-end rounded-full bg-primary px-6 py-2.5 font-semibold text-[#141412] transition-opacity disabled:bg-white/10 disabled:text-[#f5f4ef]/40"
          >
            Answer
          </button>
        </motion.div>
      )}

      <style jsx global>{`
        @keyframes think {
          0%, 100% { transform: translateY(0); opacity: 0.35; }
          50% { transform: translateY(-3px); opacity: 1; }
        }
        .think { animation: think 1.1s ease-in-out infinite; }
        @media (prefers-reduced-motion: reduce) {
          .think { animation: none; }
        }
      `}</style>
    </div>
  );
}
