"use client";

import { ArrowUp02Icon, Notification03Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useMutation, useQuery } from "convex/react";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";

import { ComposerModes, MODES, type AskMode } from "#/components/shared/composer-modes";
import { WorkingGlow } from "#/components/shared/working-glow";
import { usePushOptin } from "#/hooks/use-push-optin";
import { play } from "#/lib/sound";
import { api } from "#/server/convex/_generated/api";
import { Id } from "#/server/convex/_generated/dataModel";

/**
 * The one way to ask, on the home screen, in the catalogue and on /learn.
 *
 * Chat sends a message and the reply arrives in the thread. A lesson or a test
 * is a job instead - it takes long enough that the browser can't be the thing
 * holding it, so convex owns that state and both surfaces watch the same row.
 */
export function AskComposer({
  compact = false,
  modes = false,
  chatId,
  onChatStarted,
  onSending,
}: {
  compact?: boolean;
  modes?: boolean;
  chatId?: Id<"learningChats"> | null;
  onChatStarted?: (id: Id<"learningChats">) => void;
  onSending?: () => void;
}) {
  const job = useQuery(api.lessonJobs.mine, {});
  const start = useMutation(api.lessonJobs.start);
  const dismiss = useMutation(api.lessonJobs.dismiss);
  const setNotify = useMutation(api.lessonJobs.setNotify);
  const sendChat = useMutation(api.chat.send);
  const push = usePushOptin();
  const router = useRouter();

  const [want, setWant] = useState("");
  const [mode, setMode] = useState<AskMode>("chat");
  const box = useRef<HTMLTextAreaElement>(null);
  const [err, setErr] = useState<string | null>(null);

  const working = job?.status === "working";

  // landing on a finished build takes them straight to it, once
  const [taken, setTaken] = useState<string | null>(null);
  if (job?.status === "done" && job.lessonId && job.courseSlug && taken !== job._id) {
    setTaken(job._id);
    void dismiss({ jobId: job._id });
    play("correct");
    router.push(`/courses/${job.courseSlug}/lessons/${job.lessonId}`);
  }

  // grown by hand rather than in an effect: the height follows the text, and
  // the text only ever changes somewhere we already are. auto first, so it
  // shrinks back when a line is deleted rather than only ever growing.
  const write = (next: string) => {
    setWant(next);
    const el = box.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${el.scrollHeight}px`;
  };

  const ask = async () => {
    const request = want.trim();
    if (!request || working) return;
    setErr(null);
    write("");

    try {
      if (mode === "chat") {
        onSending?.();
        play("select");
        const id = await sendChat({ chatId: chatId ?? undefined, message: request });
        onChatStarted?.(id);
        return;
      }
      await start({ request, notify: push.state === "on", mode });
      play("select");
    } catch (e) {
      write(request);
      setErr(e instanceof Error ? e.message : "couldn't start that one");
    }
  };

  const wantNotifying = async () => {
    const ok = await push.enable();
    if (ok && job) await setNotify({ jobId: job._id, notify: true });
  };

  const wrap = compact ? "w-full" : "mx-auto w-full max-w-2xl px-2 pt-4";

  // only a build gets the glow - a chat reply is a few seconds and shows up as
  // a message, which is its own progress
  if (working) {
    return (
      <div className={wrap}>
        <WorkingGlow on request={job.request} />

        {push.state !== "unsupported" && (
          <button
            type="button"
            onClick={() => void wantNotifying()}
            disabled={push.state === "on" || push.state === "denied"}
            className="mt-3 flex w-full items-center justify-center gap-2 rounded-full py-2.5 text-sm font-semibold text-[#f5f4ef]/45 transition-colors hover:text-[#f5f4ef]/80 disabled:hover:text-[#f5f4ef]/45"
          >
            <HugeiconsIcon icon={Notification03Icon} size={17} strokeWidth={2.2} />
            {push.state === "on"
              ? "We'll ping you when it's ready"
              : push.state === "denied"
                ? "Notifications are blocked in your browser"
                : "Ping me when it's ready"}
          </button>
        )}
      </div>
    );
  }

  const problem = job?.status === "failed" ? job.problem : null;

  return (
    <div className={wrap}>
      {/* above the bar, never below: the composer is pinned to the bottom, so
          anything under it shoves the bar off its anchor */}
      {(problem || err) && (
        <p className="mb-2 px-4 text-center text-sm text-red-400">
          {problem ?? err}
        </p>
      )}

      {modes && mode === "chat" && !want && (
        <ComposerModes mode={mode} onPick={setMode} />
      )}

      {/* the writing gets the full width; everything else sits under it, where
          it can't squeeze the one part they're actually using */}
      <div
        onPointerDown={(e) => {
          // anything with its own job keeps it; the rest of the box is just
          // more room to start typing in
          if ((e.target as HTMLElement).closest("button, a, input, textarea")) {
            return;
          }
          e.preventDefault();
          box.current?.focus();
        }}
        className="flex cursor-text flex-col gap-2 rounded-3xl border-2 border-white/10 bg-white/5 px-4 py-3"
      >
        <textarea
          ref={box}
          value={want}
          onChange={(e) => write(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              void ask();
            }
          }}
          rows={1}
          placeholder={
            mode === "chat"
              ? "What do u wanna learn?"
              : MODES[mode].placeholder
          }
          className="max-h-40 min-h-7 w-full resize-none overflow-y-auto bg-transparent leading-relaxed outline-none placeholder:text-[#f5f4ef]/40"
        />

        <div className="flex items-center gap-2">
          {mode !== "chat" && <ComposerModes mode={mode} onPick={setMode} />}

          <button
            type="button"
            onClick={() => void ask()}
            disabled={!want.trim()}
            aria-label={mode === "chat" ? "Ask" : "Make it"}
            className="ml-auto flex size-10 shrink-0 items-center justify-center rounded-full bg-primary text-[#141412] transition-opacity disabled:bg-white/10 disabled:text-[#f5f4ef]/40"
          >
            <HugeiconsIcon icon={ArrowUp02Icon} size={20} strokeWidth={2.8} />
          </button>
        </div>
      </div>
    </div>
  );
}
