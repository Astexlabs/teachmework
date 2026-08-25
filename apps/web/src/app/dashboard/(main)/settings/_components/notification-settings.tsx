"use client";

import { useMutation, useQuery } from "convex/react";
import { useState } from "react";

import { SwitchRow } from "#/components/shared/switch-row";
import { usePushOptin } from "#/hooks/use-push-optin";
import { api } from "#/server/convex/_generated/api";

import { DayPicker } from "./day-picker";

type Draft = {
  reminders: boolean;
  days: number[];
  minuteOfDay: number;
  lessonReady: boolean;
};

const toClock = (m: number) =>
  `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;

const fromClock = (s: string) => {
  const [h, m] = s.split(":").map(Number);
  return (h || 0) * 60 + (m || 0);
};

export function NotificationSettings() {
  const saved = useQuery(api.notifPrefs.mine, {});
  const save = useMutation(api.notifPrefs.save);
  const push = usePushOptin();

  // seeded once, when the server value first lands - after that the draft is
  // what's on screen and every change writes straight through
  const [draft, setDraft] = useState<Draft | null>(null);
  if (saved !== undefined && !draft) {
    setDraft({
      reminders: saved.reminders,
      days: saved.days,
      minuteOfDay: saved.minuteOfDay,
      lessonReady: saved.lessonReady,
    });
  }

  if (!draft) {
    return <div className="h-40 animate-pulse rounded-2xl bg-white/5" />;
  }

  const write = (patch: Partial<Draft>) => {
    const next = { ...draft, ...patch };
    setDraft(next);
    void save({ ...next, tzOffset: -new Date().getTimezoneOffset() });
  };

  const off = push.state !== "on";

  return (
    <div className="mt-6 flex flex-col gap-1">
      <SwitchRow
        label="Notifications on this device"
        hint={
          push.state === "denied"
            ? "Blocked in your browser settings - turn it back on there first"
            : push.state === "unsupported"
              ? "This browser can't do notifications"
              : "Needed for anything below"
        }
        on={push.state === "on"}
        disabled={push.state === "denied" || push.state === "unsupported" || push.state === "asking"}
        onChange={(next) => void (next ? push.enable() : push.disable())}
      />

      <SwitchRow
        label="When a lesson is ready"
        hint="One ping when something you asked for finishes building"
        on={draft.lessonReady}
        disabled={off}
        onChange={(lessonReady) => write({ lessonReady })}
      />

      <SwitchRow
        label="Study reminders"
        hint="A nudge on the days you pick - skipped if you already studied"
        on={draft.reminders}
        disabled={off}
        onChange={async (reminders) => {
          // asking has to ride the click, so do it before writing the pref
          if (reminders && off && !(await push.enable())) return;
          write({ reminders });
        }}
      />

      {draft.reminders && !off && (
        <div className="mt-3 flex flex-col gap-4 px-4">
          <DayPicker days={draft.days} onChange={(days) => write({ days })} />

          <label className="flex items-center gap-4">
            <span className="flex-1 font-medium">At</span>
            <input
              type="time"
              value={toClock(draft.minuteOfDay)}
              onChange={(e) => write({ minuteOfDay: fromClock(e.target.value) })}
              className="rounded-xl bg-white/5 px-4 py-2.5 text-lg font-medium tabular-nums outline-none"
            />
          </label>

          {draft.days.length === 0 && (
            <p className="text-sm text-[#f5f4ef]/50">Pick at least one day or nothing will send.</p>
          )}
        </div>
      )}
    </div>
  );
}
