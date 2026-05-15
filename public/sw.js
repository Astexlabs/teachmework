self.addEventListener("install", () => self.skipWaiting());

self.addEventListener("activate", (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener("push", (event) => {
  const data = event.data ? event.data.json() : {};

  event.waitUntil(
    self.registration.showNotification(data.title || "TeachMeWork", {
      body: data.body || "You have a study reminder waiting.",
      icon: "/favicon.ico",
      badge: "/favicon.ico",
      data: {
        href: data.href || "/dashboard",
      },
    }),
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();

  event.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((clients) => {
      const href = event.notification.data?.href || "/dashboard";
      const found = clients.find((client) => "focus" in client);

      if (found) {
        found.navigate(href);
        return found.focus();
      }

      return self.clients.openWindow(href);
    }),
  );
});
