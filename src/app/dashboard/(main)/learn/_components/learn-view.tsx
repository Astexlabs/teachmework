"use client";

import { Home01Icon, Menu01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useQuery } from "convex/react";
import { useState } from "react";

import { AskComposer } from "#/components/shared/ask-composer";
import { CompanionOrb } from "#/components/shared/companion-orb";
import { api } from "#/server/convex/_generated/api";
import { Id } from "#/server/convex/_generated/dataModel";

import { ChatRecents } from "./chat-recents";
import { ChatThread } from "./chat-thread";
import { LessonHistory } from "./lesson-history";
import { ViewSwitch } from "./view-switch";

export function LearnView() {
  const params = useSearchParams();
  const [view, setView] = useState<"chat" | "history">(
    params.get("view") === "history" ? "history" : "chat",
  );

  // the history data is small and the socket is already open, so hold the
  // subscription here rather than only while that tab is up - switching then
  // renders what has been sitting in the cache instead of waiting on a fetch
  const quests = useQuery(api.learning.sideQuests, {});

  // still linkable, without asking next for a payload to render what is
  // already mounted
  const show = (next: "chat" | "history") => {
    setView(next);
    window.history.replaceState(null, "", next === "history" ? "/learn?view=history" : "/learn");
  };

  const [chatId, setChatId] = useState<Id<"learningChats"> | null>(null);
  const [recentsOpen, setRecentsOpen] = useState(false);
  const [turn, setTurn] = useState(0);

  const open = (id: Id<"learningChats"> | null) => {
    setChatId(id);
    setRecentsOpen(false);
  };

  return (
    <main className="flex min-h-dvh flex-col bg-[#141412] text-[#f5f4ef]">
      <ChatRecents
        open={recentsOpen}
        activeId={chatId}
        onPick={open}
        onNew={() => open(null)}
        onClose={() => setRecentsOpen(false)}
      />

      {/* the screen has no header or navbar, so the way out lives here */}
      <div className="sticky top-0 z-20 flex items-center gap-2 bg-[#141412] px-4 py-3">
        <button
          type="button"
          onClick={() => setRecentsOpen(true)}
          aria-label="Recent chats"
          className="flex size-9 shrink-0 items-center justify-center rounded-full text-[#f5f4ef]/50 transition-colors hover:bg-white/5 hover:text-[#f5f4ef]"
        >
          <HugeiconsIcon icon={Menu01Icon} size={22} strokeWidth={2.4} />
        </button>

        <div className="flex flex-1 justify-center">
          <ViewSwitch active={view} onPick={show} />
        </div>

        <Link
          href="/courses"
          aria-label="Leave"
          className="flex px-3 bg-muted/50 gap-1 h-9 shrink-0 items-center justify-center rounded-full text-[#f5f4ef]/50 transition-colors hover:bg-white/5 hover:text-[#f5f4ef] text-sm font-bold"
        >
          <HugeiconsIcon icon={Home01Icon} className="fill-muted" size={16} strokeWidth={2.4} />

          <span>Home</span>
        </Link>
      </div>

      {view === "history" ? (
        <div className="mx-auto w-full max-w-2xl flex-1 px-5 pb-16 pt-4">
          <LessonHistory quests={quests} />
        </div>
      ) : (
        <>
          <div className="mx-auto flex w-full max-w-2xl flex-1 flex-col px-5">
            {chatId ? (
              <ChatThread
                chatId={chatId}
                turn={turn}
                onAnswered={() => setTurn((n) => n + 1)}
              />
            ) : (
              // she sits in the empty middle, faint - the room to think is the
              // point of the screen, and the composer waits at the bottom
              <div className="flex flex-1 items-center justify-center">
                <CompanionOrb size={120} className="opacity-15" />
              </div>
            )}
          </div>

          <div className="sticky bottom-0 mx-auto w-full max-w-2xl bg-[#141412] px-5 pb-6 pt-2">
            <AskComposer
              modes
              chatId={chatId}
              onChatStarted={setChatId}
              onSending={() => setTurn((n) => n + 1)}
            />
          </div>
        </>
      )}
    </main>
  );
}
