"use client";

import { useBareScreen } from "#/hooks/use-bare-screen";

/** Room for the floating navbar, and none when the navbar isn't there. */
export function NavGap() {
  const bare = useBareScreen();
  if (bare) return null;

  return <div className="h-24 md:h-0" aria-hidden />;
}
