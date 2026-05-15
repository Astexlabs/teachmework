"use client";

import { useState } from "react";
import { useQuery } from "convex/react";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  AiBookIcon,
  MessageQuestionIcon,
  Search01Icon,
  SparklesIcon,
} from "@hugeicons/core-free-icons";

import { api } from "#/server/convex/_generated/api";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "#/components/ui/sheet";

type TutorMode = "plan" | "quiz" | "explain" | "search";

type TutorMessage = {
  role: "user" | "assistant";
  text: string;
};

type TutorReply = {
  title: string;
  body: string;
  chips: string[];
  note?: string;
};

const quickModes: { mode: TutorMode; label: string; prompt: string }[] = [
  { mode: "plan", label: "Plan my study", prompt: "Help me plan my next study session." },
  { mode: "quiz", label: "Quiz me", prompt: "Quiz me on my weakest topic." },
  { mode: "explain", label: "Explain simply", prompt: "Explain this simply with one example." },
  { mode: "search", label: "Check updates", prompt: "Search for the latest official exam update." },
];

export function TutorFab() {
  const profile = useQuery(api.learnerProfiles.me, {});
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState<TutorMode>("plan");
  const [prompt, setPrompt] = useState("");
  const [pending, setPending] = useState(false);
  const [reply, setReply] = useState<TutorReply | null>(null);
  const [thread, setThread] = useState<TutorMessage[]>([
    {
      role: "assistant",
      text: "Ask for a study plan, a short quiz, a simple explanation, or a search-backed answer.",
    },
  ]);

  async function send(nextMode: TutorMode, nextPrompt: string) {
    const clean = nextPrompt.trim();
    if (!clean) return;

    setPending(true);
    setMode(nextMode);
    setThread((items) => [...items, { role: "user", text: clean }]);

    const res = await fetch("/api/tutor", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        mode: nextMode,
        message: clean,
        profile: profile
          ? {
              displayName: profile.displayName,
              stage: profile.stage,
              targetExams: profile.targetExams,
              subjects: profile.subjects,
              weakTopics: profile.weakTopics,
            }
          : null,
      }),
    });

    const data = (await res.json()) as TutorReply | { message: string };
    if (!res.ok || !("title" in data)) {
      setThread((items) => [
        ...items,
        { role: "assistant", text: "I could not answer that just now. Try a shorter prompt." },
      ]);
      setPending(false);
      return;
    }

    setReply(data);
    setThread((items) => [
      ...items,
      { role: "assistant", text: `${data.title}\n\n${data.body}` },
    ]);
    setPrompt("");
    setPending(false);
  }

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <button
          type="button"
          className="fixed right-4 bottom-24 z-40 flex h-14 items-center gap-2 rounded-full bg-[#123b32] px-5 text-sm font-semibold text-white md:bottom-6"
        >
          <HugeiconsIcon icon={SparklesIcon} size={18} />
          Tutor
        </button>
      </SheetTrigger>
      <SheetContent
        side="bottom"
        showCloseButton={false}
        className="h-[84dvh] rounded-t-[2rem] border-0 bg-[#f7f6f1] p-0 sm:max-w-none"
      >
        <SheetHeader className="border-0 px-5 pt-5 pb-3">
          <SheetTitle className="text-[1rem] text-[#17352e]">Study tutor</SheetTitle>
          <SheetDescription className="text-[#587067]">
            Ask for a plan, quick practice, a plain explanation, or a search-backed answer.
          </SheetDescription>
        </SheetHeader>

        <div className="flex flex-wrap gap-2 px-5 pb-4">
          {quickModes.map((item) => (
            <button
              key={item.mode}
              type="button"
              onClick={() => send(item.mode, item.prompt)}
              className={`rounded-full px-3 py-2 text-xs font-medium ${
                mode === item.mode ? "bg-[#d7ebd9] text-[#17352e]" : "bg-white text-[#587067]"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="flex-1 space-y-3 overflow-y-auto px-5 pb-40">
          {thread.map((item, idx) => (
            <div
              key={`${item.role}-${idx}`}
              className={`rounded-[1.5rem] px-4 py-3 text-sm leading-6 whitespace-pre-line ${
                item.role === "assistant"
                  ? "bg-white text-[#17352e]"
                  : "ml-10 bg-[#123b32] text-white"
              }`}
            >
              {item.text}
            </div>
          ))}

          {reply ? (
            <div className="rounded-[1.5rem] bg-[#e8f1ea] px-4 py-4 text-[#17352e]">
              <p className="text-xs font-semibold uppercase">Tutor focus</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {reply.chips.map((chip) => (
                  <span key={chip} className="rounded-full bg-white px-3 py-1 text-xs">
                    {chip}
                  </span>
                ))}
              </div>
              {reply.note ? <p className="mt-3 text-xs text-[#587067]">{reply.note}</p> : null}
            </div>
          ) : null}
        </div>

        <div className="absolute inset-x-0 bottom-0 space-y-3 bg-[#f7f6f1] px-5 pt-3 pb-6">
          <div className="grid grid-cols-3 gap-2 text-[#587067]">
            <div className="rounded-[1.25rem] bg-white px-3 py-3 text-center text-xs">
              <HugeiconsIcon icon={MessageQuestionIcon} size={16} className="mx-auto mb-2" />
              Quiz
            </div>
            <div className="rounded-[1.25rem] bg-white px-3 py-3 text-center text-xs">
              <HugeiconsIcon icon={AiBookIcon} size={16} className="mx-auto mb-2" />
              Explain
            </div>
            <div className="rounded-[1.25rem] bg-white px-3 py-3 text-center text-xs">
              <HugeiconsIcon icon={Search01Icon} size={16} className="mx-auto mb-2" />
              Search
            </div>
          </div>

          <div className="flex items-end gap-2 rounded-[1.5rem] bg-white p-2">
            <textarea
              value={prompt}
              onChange={(event) => setPrompt(event.target.value)}
              placeholder="Ask your tutor anything about your study path."
              className="min-h-14 flex-1 resize-none bg-transparent px-3 py-2 text-sm text-[#17352e] outline-none placeholder:text-[#8ca198]"
            />
            <button
              type="button"
              disabled={pending}
              onClick={() => send(mode, prompt)}
              className="rounded-full bg-[#123b32] px-4 py-3 text-sm font-semibold text-white disabled:opacity-50"
            >
              {pending ? "..." : "Send"}
            </button>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
