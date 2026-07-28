"use client";

import { useMutation } from "convex/react";
import { useState } from "react";

import { api } from "#/server/convex/_generated/api";

// the key travels as base64url in the env and as bytes to the browser
function toBytes(base64url: string) {
  const padded = (base64url + "=".repeat((4 - (base64url.length % 4)) % 4))
    .replace(/-/g, "+")
    .replace(/_/g, "/");
  const raw = atob(padded);
  return Uint8Array.from([...raw].map((c) => c.charCodeAt(0)));
}

export type PushState = "unsupported" | "off" | "asking" | "on" | "denied";

/**
 * Turning this on has to happen inside the click - browsers only grant
 * notification permission from a real gesture, so this can't be an effect.
 */
export function usePushOptin() {
  const save = useMutation(api.pushSubscriptions.save);
  const [state, setState] = useState<PushState>(() => {
    if (typeof window === "undefined") return "off";
    if (!("Notification" in window) || !("serviceWorker" in navigator)) {
      return "unsupported";
    }
    return Notification.permission === "granted"
      ? "on"
      : Notification.permission === "denied"
        ? "denied"
        : "off";
  });

  const enable = async () => {
    const key = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
    if (!key || state === "unsupported") return false;

    setState("asking");
    try {
      const granted = await Notification.requestPermission();
      if (granted !== "granted") {
        setState(granted === "denied" ? "denied" : "off");
        return false;
      }

      const reg = await navigator.serviceWorker.ready;
      const sub =
        (await reg.pushManager.getSubscription()) ??
        (await reg.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: toBytes(key),
        }));

      const json = sub.toJSON();
      if (!json.keys?.p256dh || !json.keys?.auth) {
        setState("off");
        return false;
      }

      await save({
        endpoint: sub.endpoint,
        p256dh: json.keys.p256dh,
        auth: json.keys.auth,
        userAgent: navigator.userAgent,
      });
      setState("on");
      return true;
    } catch {
      setState("off");
      return false;
    }
  };

  return { state, enable };
}
