"use client";

import { useEffect, useRef } from "react";

const reloaded = () => {
  const [nav] = performance.getEntriesByType(
    "navigation",
  ) as PerformanceNavigationTiming[];
  return nav?.type === "reload";
};

/**
 * Warns before a refresh or tab close, and works out whether arriving here
 * counts as a fresh visit or as coming back from a refresh.
 *
 * React doesn't run effect cleanups when a page unloads, so a cleanup that
 * fires means an in-app navigation - a real exit, and the marker goes with it.
 * A refresh tears the page down without cleanup, so the marker survives and
 * proves we never actually left.
 */
export function useLeaveGuard({
  key,
  warn,
  onArrive,
  onLeave,
}: {
  key: string;
  warn: boolean;
  onArrive: () => void;
  onLeave: () => void;
}) {
  // callbacks are rebuilt every render; hold the latest so the marker effect
  // can stay keyed on the lesson alone and never re-run mid-lesson
  const latest = useRef({ onArrive, onLeave });
  useEffect(() => {
    latest.current = { onArrive, onLeave };
  });

  useEffect(() => {
    if (!warn) return;
    const ask = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", ask);
    return () => window.removeEventListener("beforeunload", ask);
  }, [warn]);

  useEffect(() => {
    const cameBack = sessionStorage.getItem(key) === "here" && reloaded();
    if (!cameBack) latest.current.onArrive();
    sessionStorage.setItem(key, "here");

    return () => {
      sessionStorage.removeItem(key);
      latest.current.onLeave();
    };
  }, [key]);
}
