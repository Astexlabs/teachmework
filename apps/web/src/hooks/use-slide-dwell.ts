"use client";

import { useEffect, useState } from "react";

/**
 * True once someone has sat on the same slide longer than they usually would.
 * `key` is the slide id - changing it starts the clock again.
 */
export function useSlideDwell(key: string, ms = 25_000) {
  const [stalled, setStalled] = useState(false);

  // reset during render rather than in an effect, so a new slide never shows
  // the previous slide's nudge for a frame
  const [seen, setSeen] = useState(key);
  if (key !== seen) {
    setSeen(key);
    setStalled(false);
  }

  useEffect(() => {
    const timer = setTimeout(() => setStalled(true), ms);
    return () => clearTimeout(timer);
  }, [key, ms]);

  return stalled;
}
