"use client";

import { VolumeHighIcon, VolumeOffIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useState } from "react";

import { isMuted, loadMuted, play, setMuted } from "#/lib/sound";

export function SoundToggle({ className = "" }: { className?: string }) {
  // read the saved preference once, during the first render
  const [ready, setReady] = useState(false);
  const [off, setOff] = useState(false);
  if (!ready) {
    setReady(true);
    loadMuted();
    setOff(isMuted());
  }

  return (
    <button
      type="button"
      onClick={() => {
        const next = !isMuted();
        setMuted(next);
        setOff(next);
        // unmuting should say so out loud
        if (!next) play("select");
      }}
      aria-label={off ? "Turn sound on" : "Turn sound off"}
      aria-pressed={!off}
      className={`flex size-9 shrink-0 items-center justify-center rounded-full text-[#f5f4ef]/50 transition-colors hover:bg-white/5 hover:text-[#f5f4ef]/80 ${className}`}
    >
      <HugeiconsIcon
        icon={off ? VolumeOffIcon : VolumeHighIcon}
        size={20}
        strokeWidth={2.2}
      />
    </button>
  );
}
