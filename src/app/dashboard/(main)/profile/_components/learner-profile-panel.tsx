"use client";

import Link from "next/link";
import { SignInButton, SignOutButton, useUser } from "@clerk/nextjs";
import { useMutation, useQuery } from "convex/react";
import { useConvexAuth } from "convex/react";
import { useState } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  Notification01Icon,
  UserCircleIcon,
  Logout01Icon,
  Tick02Icon,
} from "@hugeicons/core-free-icons";

import { api } from "#/server/convex/_generated/api";

const stageOptions = [
  { value: "secondary", label: "Senior secondary" },
  { value: "k6", label: "Primary" },
  { value: "college", label: "College" },
  { value: "skills", label: "Programming and skills" },
] as const;

const examOptions = ["JAMB", "WAEC", "NECO", "Post-UTME"];
const subjectOptions = ["Mathematics", "English", "Physics", "Chemistry", "Programming"];
const goalOptions = ["Daily consistency", "Exam confidence", "Timed practice", "Live classes"];

type ProfileDraft = {
  stage: (typeof stageOptions)[number]["value"];
  targetExams: string[];
  subjects: string[];
  goals: string[];
  focusTopic: string;
  pushEnabled: boolean;
  liveClassReminders: boolean;
  streakReminders: boolean;
  tournamentReminders: boolean;
};

export function LearnerProfilePanel() {
  const { user, isLoaded } = useUser();
  const { isAuthenticated } = useConvexAuth();
  const summary = useQuery(api.progress.mySummary, isAuthenticated ? {} : "skip");
  const profile = useQuery(api.learnerProfiles.me, isAuthenticated ? {} : "skip");
  const saveProfile = useMutation(api.learnerProfiles.save);
  const savePush = useMutation(api.pushSubscriptions.save);
  const removePush = useMutation(api.pushSubscriptions.remove);

  const [draft, setDraft] = useState<ProfileDraft | null>(null);
  const [status, setStatus] = useState("");
  const [saving, setSaving] = useState(false);

  function toggle(items: string[], value: string) {
    return items.includes(value) ? items.filter((item) => item !== value) : [...items, value];
  }

  const view = draft ?? {
    stage: profile?.stage ?? "secondary",
    targetExams: profile?.targetExams?.length ? profile.targetExams : ["JAMB"],
    subjects: profile?.subjects?.length ? profile.subjects : ["Mathematics", "Physics"],
    goals: profile?.goals?.length ? profile.goals : ["Daily consistency", "Timed practice"],
    focusTopic: profile?.weakTopics[0]?.topic ?? "",
    pushEnabled: profile?.pushEnabled ?? false,
    liveClassReminders: profile?.liveClassReminders ?? true,
    streakReminders: profile?.streakReminders ?? true,
    tournamentReminders: profile?.tournamentReminders ?? true,
  };

  function base64ToUint8Array(value: string) {
    const padding = "=".repeat((4 - (value.length % 4)) % 4);
    const base64 = (value + padding).replace(/-/g, "+").replace(/_/g, "/");
    const raw = window.atob(base64);
    const out = new Uint8Array(raw.length);

    for (let idx = 0; idx < raw.length; idx += 1) out[idx] = raw.charCodeAt(idx);

    return out;
  }

  async function syncPushState(enabled: boolean, permission: NotificationPermission) {
    if (!("serviceWorker" in navigator) || !("PushManager" in window)) return;

    const reg = await navigator.serviceWorker.ready;
    const sub = await reg.pushManager.getSubscription();

    if (!enabled) {
      if (sub) {
        await removePush({ endpoint: sub.endpoint });
        await sub.unsubscribe();
      }
      return;
    }

    if (permission !== "granted") return;

    const key = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
    if (!key) return;

    const nextSub =
      sub ||
      (await reg.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: base64ToUint8Array(key),
      }));

    const data = nextSub.toJSON();
    await savePush({
      endpoint: nextSub.endpoint,
      p256dh: data.keys?.p256dh || "",
      auth: data.keys?.auth || "",
      userAgent: navigator.userAgent,
    });
  }

  async function onSave() {
    if (!isAuthenticated) return;

    setSaving(true);
    setStatus("");

    let permission: NotificationPermission = "default";
    if (view.pushEnabled && "Notification" in window) {
      permission = await Notification.requestPermission();
    } else if ("Notification" in window) {
      permission = Notification.permission;
    }

    await saveProfile({
      stage: view.stage,
      targetExams: view.targetExams,
      subjects: view.subjects,
      goals: view.goals,
      weakTopics: view.focusTopic.trim()
        ? [{ subject: view.subjects[0] || "General", topic: view.focusTopic.trim() }]
        : [],
      pushPermission: permission,
      pushEnabled: view.pushEnabled && permission === "granted",
      liveClassReminders: view.liveClassReminders,
      streakReminders: view.streakReminders,
      tournamentReminders: view.tournamentReminders,
    });

    await syncPushState(view.pushEnabled && permission === "granted", permission);

    setSaving(false);
    setStatus("Saved");
    setDraft(null);
  }

  if (!isLoaded) {
    return <div className="min-h-[60vh] bg-[#f7f6f1]" />;
  }

  if (!isAuthenticated || !user) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center px-6">
        <div className="max-w-sm rounded-[2rem] bg-white px-6 py-8 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#eef1eb]">
            <HugeiconsIcon icon={UserCircleIcon} size={28} className="text-[#587067]" />
          </div>
          <p className="mt-5 text-lg font-semibold text-[#17352e]">Save your study path</p>
          <p className="mt-2 text-sm leading-6 text-[#587067]">
            Sign in to keep your level, subjects, reminders, and progress in sync.
          </p>
          <SignInButton mode="modal">
            <button className="mt-5 rounded-full bg-[#123b32] px-5 py-3 text-sm font-semibold text-white">
              Sign in
            </button>
          </SignInButton>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-full bg-[#f7f6f1]">
      <header className="sticky top-0 z-10 bg-[#f7f6f1]/95 px-4 pt-4 pb-3 backdrop-blur">
        <div className="mx-auto flex w-full max-w-3xl items-start justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-[#587067]">Profile and preferences</p>
            <h1 className="mt-1 text-[1.35rem] font-semibold text-[#17352e]">Shape your study flow</h1>
            <p className="mt-1 text-sm leading-6 text-[#587067]">
              Tell the app what you are preparing for so tests, reminders, tutor prompts, and rankings feel more useful.
            </p>
          </div>
          <button
            type="button"
            onClick={onSave}
            disabled={saving}
            className="rounded-full bg-[#123b32] px-4 py-2 text-sm font-semibold text-white disabled:opacity-60"
          >
            {saving ? "Saving" : "Save"}
          </button>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-3xl flex-col gap-4 px-4 pb-28 pt-4">
        <div className="rounded-[2rem] bg-white px-5 py-5">
          <p className="text-sm font-semibold text-[#17352e]">{user.fullName || user.firstName || "Learner"}</p>
          <p className="mt-1 text-sm text-[#587067]">{user.primaryEmailAddress?.emailAddress}</p>
          <p className="mt-4 text-sm leading-6 text-[#587067]">
            {summary?.totalDone
              ? `You have completed ${summary.totalDone} lesson${summary.totalDone === 1 ? "" : "s"} so far.`
              : "You have not completed a lesson yet. Once you start, your dashboard will adapt faster."}
          </p>
          {status ? (
            <div className="mt-4 inline-flex items-center gap-2 rounded-full bg-[#e8f1ea] px-3 py-2 text-xs font-medium text-[#123b32]">
              <HugeiconsIcon icon={Tick02Icon} size={14} />
              {status}
            </div>
          ) : null}
        </div>

        <div className="rounded-[2rem] bg-white px-5 py-5">
          <p className="text-sm font-semibold text-[#17352e]">Level</p>
          <div className="mt-4 flex flex-wrap gap-2">
            {stageOptions.map((option) => (
              <button
                key={option.value}
                type="button"
                onClick={() => setDraft({ ...view, stage: option.value })}
                className={`rounded-full px-4 py-2 text-sm ${
                  view.stage === option.value ? "bg-[#123b32] text-white" : "bg-[#f4f3ee] text-[#587067]"
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-[2rem] bg-white px-5 py-5">
          <p className="text-sm font-semibold text-[#17352e]">Target exams</p>
          <div className="mt-4 flex flex-wrap gap-2">
            {examOptions.map((option) => (
              <button
                key={option}
                type="button"
                onClick={() => setDraft({ ...view, targetExams: toggle(view.targetExams, option) })}
                className={`rounded-full px-4 py-2 text-sm ${
                  view.targetExams.includes(option)
                    ? "bg-[#d7ebd9] text-[#17352e]"
                    : "bg-[#f4f3ee] text-[#587067]"
                }`}
              >
                {option}
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-[2rem] bg-white px-5 py-5">
          <p className="text-sm font-semibold text-[#17352e]">Subjects</p>
          <div className="mt-4 flex flex-wrap gap-2">
            {subjectOptions.map((option) => (
              <button
                key={option}
                type="button"
                onClick={() => setDraft({ ...view, subjects: toggle(view.subjects, option) })}
                className={`rounded-full px-4 py-2 text-sm ${
                  view.subjects.includes(option)
                    ? "bg-[#d7ebd9] text-[#17352e]"
                    : "bg-[#f4f3ee] text-[#587067]"
                }`}
              >
                {option}
              </button>
            ))}
          </div>
          <input
            value={view.focusTopic}
            onChange={(event) => setDraft({ ...view, focusTopic: event.target.value })}
            placeholder="Weak topic to focus on next"
            className="mt-4 w-full rounded-[1.25rem] bg-[#f4f3ee] px-4 py-3 text-sm text-[#17352e] outline-none placeholder:text-[#8ca198]"
          />
        </div>

        <div className="rounded-[2rem] bg-white px-5 py-5">
          <p className="text-sm font-semibold text-[#17352e]">What matters most right now</p>
          <div className="mt-4 flex flex-wrap gap-2">
            {goalOptions.map((option) => (
              <button
                key={option}
                type="button"
                onClick={() => setDraft({ ...view, goals: toggle(view.goals, option) })}
                className={`rounded-full px-4 py-2 text-sm ${
                  view.goals.includes(option) ? "bg-[#d7ebd9] text-[#17352e]" : "bg-[#f4f3ee] text-[#587067]"
                }`}
              >
                {option}
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-[2rem] bg-white px-5 py-5">
          <div className="flex items-center gap-2">
            <HugeiconsIcon icon={Notification01Icon} size={18} className="text-[#123b32]" />
            <p className="text-sm font-semibold text-[#17352e]">Reminders</p>
          </div>
          <div className="mt-4 space-y-3">
            <label className="flex items-center justify-between gap-4 text-sm text-[#17352e]">
              <span>Allow push reminders</span>
              <input
                type="checkbox"
                checked={view.pushEnabled}
                onChange={(event) => setDraft({ ...view, pushEnabled: event.target.checked })}
                className="h-4 w-4 accent-[#123b32]"
              />
            </label>
            <label className="flex items-center justify-between gap-4 text-sm text-[#17352e]">
              <span>Live class reminders</span>
              <input
                type="checkbox"
                checked={view.liveClassReminders}
                onChange={(event) => setDraft({ ...view, liveClassReminders: event.target.checked })}
                className="h-4 w-4 accent-[#123b32]"
              />
            </label>
            <label className="flex items-center justify-between gap-4 text-sm text-[#17352e]">
              <span>Daily streak reminders</span>
              <input
                type="checkbox"
                checked={view.streakReminders}
                onChange={(event) => setDraft({ ...view, streakReminders: event.target.checked })}
                className="h-4 w-4 accent-[#123b32]"
              />
            </label>
            <label className="flex items-center justify-between gap-4 text-sm text-[#17352e]">
              <span>Tournament reminders</span>
              <input
                type="checkbox"
                checked={view.tournamentReminders}
                onChange={(event) => setDraft({ ...view, tournamentReminders: event.target.checked })}
                className="h-4 w-4 accent-[#123b32]"
              />
            </label>
          </div>
        </div>

        <div className="rounded-[2rem] bg-[#dfe8e2] px-5 py-5 text-[#17352e]">
          <p className="text-sm font-semibold">PWA setup</p>
          <p className="mt-2 text-sm leading-6 text-[#587067]">
            Add the app to your home screen from your browser menu for a cleaner mobile experience and better reminder support.
          </p>
          <Link href="/dashboard/tests" className="mt-4 inline-block text-sm font-semibold text-[#123b32]">
            Open timed tests
          </Link>
        </div>

        <SignOutButton>
          <button type="button" className="flex items-center justify-center gap-2 rounded-[1.5rem] bg-white px-5 py-4 text-sm text-[#8f3f3f]">
            <HugeiconsIcon icon={Logout01Icon} size={16} />
            Sign out
          </button>
        </SignOutButton>
      </main>
    </div>
  );
}
