"use client";

import { useEffect } from "react";

export function PwaShell() {
  useEffect(() => {
    if (!("serviceWorker" in navigator)) return;

    navigator.serviceWorker
      .register("/sw.js", {
        scope: "/",
        updateViaCache: "none",
      })
      .catch(() => null);
  }, []);

  return null;
}
