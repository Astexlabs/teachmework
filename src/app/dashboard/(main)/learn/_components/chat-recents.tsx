"use client";

import { PencilEdit02Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useQuery } from "convex/react";
import { AnimatePresence, motion } from "motion/react";

import { api } from "#/server/convex/_generated/api";
import { Id } from "#/server/convex/_generated/dataModel";

export function ChatRecents({
  open,
  activeId,
  onPick,
  onNew,
  onClose,
}: {
  open: boolean;
  activeId: Id<"learningChats"> | null;
  onPick: (id: Id<"learningChats">) => void;
  onNew: () => void;
  onClose: () => void;
}) {
  const chats = useQuery(api.chat.mine, open ? {} : "skip");

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.button
            type="button"
            aria-label="Close"
            onClick={onClose}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-40 cursor-default bg-black/50"
          />

          <motion.aside
            initial={{ x: "-100%" }}
            animate={{ x: 0 }}
            exit={{ x: "-100%" }}
            transition={{ type: "spring", stiffness: 420, damping: 40 }}
            className="fixed inset-y-0 left-0 z-50 flex w-72 flex-col bg-[#1a1a18] px-3 py-4"
          >
            <button
              type="button"
              onClick={onNew}
              className="flex items-center gap-3 rounded-xl bg-white/5 px-3 py-3 text-left font-semibold transition-colors hover:bg-white/10"
            >
              <HugeiconsIcon
                icon={PencilEdit02Icon}
                size={19}
                strokeWidth={2.1}
              />
              New chat
            </button>

            <p className="mb-1 mt-6 px-3 text-xs font-semibold uppercase text-[#f5f4ef]/30">
              Recents
            </p>

            <div className="-mr-1 flex min-h-0 flex-1 flex-col gap-0.5 overflow-y-auto pr-1">
              {chats?.length === 0 && (
                <p className="px-3 py-2 text-sm text-[#f5f4ef]/30">
                  Nothing yet
                </p>
              )}
              {chats?.map((c) => (
                <button
                  key={c._id}
                  type="button"
                  onClick={() => onPick(c._id)}
                  className={`truncate rounded-xl px-3 py-2.5 text-left text-sm transition-colors ${
                    c._id === activeId
                      ? "bg-white/10 text-[#f5f4ef]"
                      : "text-[#f5f4ef]/60 hover:bg-white/5 hover:text-[#f5f4ef]"
                  }`}
                >
                  {c.title}
                </button>
              ))}
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
