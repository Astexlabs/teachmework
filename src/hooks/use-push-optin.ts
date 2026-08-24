"use client";

import { useMutation } from "convex/react";
import { useEffect, useState } from "react";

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

function permissionState(): PushState {
  if (typeof window === "undefined") return "off";
  if (!("Notification" in window) || !("serviceWorker" in navigator)) return "unsupported";
  if (Notification.permission === "granted") return "on";
  return Notification.permission === "denied" ? "denied" : "off";
}

/**
 * Turning this on has to happen inside the click - browsers only grant
 * notification permission from a real gesture, so this can't be an effect.
 */
export function usePushOptin() {
  const save = useMutation(api.pushSubscriptions.save);
  const remove = useMutation(api.pushSubscriptions.remove);
  const [state, setState] = useState<PushState>(permissionState);

  // an endpoint the browser quietly rotated leaves us pushing into nothing, so
  // re-save whatever it holds now on every load that already has permission
  useEffect(() => {
    if (state !== "on") return;
    let live = true;

    void (async () => {
      const reg = await navigator.serviceWorker.ready;
      const sub = await reg.pushManager.getSubscription();
      if (!live) return;
      // permission granted with nothing subscribed is someone who turned it
      // back off here - the browser keeps the grant, we don't keep the row
      if (!sub) {
        setState("off");
        return;
      }

      const json = sub.toJSON();
      if (!json.keys?.p256dh || !json.keys.auth) return;

      await save({
        endpoint: sub.endpoint,
        p256dh: json.keys.p256dh,
        auth: json.keys.auth,
        userAgent: navigator.userAgent,
      }).catch(() => null);
    })();

    return () => {
      live = false;
    };
  }, [state, save]);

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

  /** Permission itself is the browser's to hand back - we just stop sending. */
  const disable = async () => {
    try {
      const reg = await navigator.serviceWorker.ready;
      const sub = await reg.pushManager.getSubscription();
      if (sub) {
        await remove({ endpoint: sub.endpoint });
        await sub.unsubscribe();
      }
    } catch {
      // nothing to undo if the browser already dropped it
    }
    setState("off");
  };

  return { state, enable, disable };
}
