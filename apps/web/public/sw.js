self.addEventListener("install", () => self.skipWaiting());

self.addEventListener("activate", (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener("push", (event) => {
  let data = {};
  try {
    data = event.data ? event.data.json() : {};
  } catch {
    data = { body: event.data ? event.data.text() : "" };
  }

  const href = data.href || "/learn";
  // same tag means a repeat replaces the one already in the tray
  const tag = data.tag || "teachmework";

  event.waitUntil(
    self.registration.showNotification(data.title || "TeachMeWork", {
      body: data.body || "You have a study reminder waiting.",
      icon: "/icons/icon-192.png",
      badge: "/icons/badge-72.png",
      tag,
      renotify: true,
      data: { href },
      actions: [
        { action: "open", title: "Open" },
        { action: "dismiss", title: "Not now" },
      ],
    }),
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  if (event.action === "dismiss") return;

  const href = event.notification.data?.href || "/learn";

  event.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((clients) => {
      const target = new URL(href, self.location.origin);
      // one of our own tabs beats opening a new one - but only ours, a client
      // on another origin can't be navigated
      const mine = clients.find((c) => new URL(c.url).origin === target.origin);

      if (mine) {
        return Promise.resolve(mine.focus()).then(() => mine.navigate(target.href));
      }
      return self.clients.openWindow(target.href);
    }),
  );
});

/**
 * The browser can retire a subscription without asking. Nothing in here is
 * signed in, so the old endpoint is what tells the server which row to move.
 */
self.addEventListener("pushsubscriptionchange", (event) => {
  event.waitUntil(
    (async () => {
      const old = event.oldSubscription;
      if (!old?.endpoint) return;

      const key =
        old.options?.applicationServerKey ||
        (await fetch("/api/push/key")
          .then((r) => r.json())
          .then((r) => r.key)
          .catch(() => null));
      if (!key) return;

      const fresh =
        event.newSubscription ||
        (await self.registration.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: key,
        }));

      const json = fresh.toJSON();
      if (!json.keys?.p256dh || !json.keys?.auth) return;

      await fetch("/api/push/resubscribe", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          oldEndpoint: old.endpoint,
          endpoint: fresh.endpoint,
          p256dh: json.keys.p256dh,
          auth: json.keys.auth,
        }),
      }).catch(() => null);
    })(),
  );
});
