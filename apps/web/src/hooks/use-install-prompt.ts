"use client";

import { useEffect, useState, useSyncExternalStore } from "react";

type InstallEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<unknown> };

const SNOOZE_KEY = "tmw:install-snoozed";
// they said not now, not never - ask again in an hour, until it's installed
const SNOOZE_MS = 3_600_000;

function installed() {
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    (navigator as { standalone?: boolean }).standalone === true
  );
}

function snoozed() {
  return Date.now() - Number(localStorage.getItem(SNOOZE_KEY) ?? 0) < SNOOZE_MS;
}

// ios has no beforeinstallprompt - safari only installs from the share sheet,
// so there we show the steps instead of a button
function iosWaiting() {
  const ua = navigator.userAgent;
  if (!/iphone|ipad|ipod/i.test(ua) || /crios|fxios/i.test(ua)) return false;
  return !installed() && !snoozed();
}

// a device fact, not a subscription - but reading it through the store is what
// keeps the server render and the first client render agreeing
const noSubscribe = () => () => {};

/**
 * Chrome fires beforeinstallprompt once, early, and only if it feels like it.
 * Catching it is inherently an effect - the event is the browser's, not ours.
 */
export function useInstallPrompt() {
  const [event, setEvent] = useState<InstallEvent | null>(null);
  const [dismissed, setDismissed] = useState(false);
  const ios = useSyncExternalStore(noSubscribe, iosWaiting, () => false);

  useEffect(() => {
    if (installed() || snoozed()) return;

    const catchIt = (e: Event) => {
      e.preventDefault();
      setEvent(e as InstallEvent);
    };
    const done = () => setEvent(null);

    window.addEventListener("beforeinstallprompt", catchIt);
    window.addEventListener("appinstalled", done);
    return () => {
      window.removeEventListener("beforeinstallprompt", catchIt);
      window.removeEventListener("appinstalled", done);
    };
  }, []);

  // dismissing parks it rather than ending it, so the offer comes back round
  // on the same hour whether they reload or just stay on the page
  useEffect(() => {
    if (!dismissed) return;

    const id = setTimeout(() => {
      if (!installed()) setDismissed(false);
    }, SNOOZE_MS);
    return () => clearTimeout(id);
  }, [dismissed]);

  const install = async () => {
    if (!event) return;
    await event.prompt();
    await event.userChoice;
    setEvent(null);
  };

  const snooze = () => {
    localStorage.setItem(SNOOZE_KEY, String(Date.now()));
    setDismissed(true);
  };

  return {
    canInstall: !dismissed && event !== null,
    ios: !dismissed && ios,
    install,
    snooze,
  };
}
