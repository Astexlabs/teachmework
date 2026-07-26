import type { SlideBody } from "./schema";

/**
 * What the companion says before anyone has asked it anything. Deliberately
 * canned rather than generated - it fires on a timer, and paying for a model
 * call every time somebody reads slowly would be daft. The model only gets
 * involved once they actually tap.
 */
export function nudgeLine(body: SlideBody, misses: number): string {
  if (misses >= 2) return "Want to come at this from another angle?";
  if (misses === 1) return "Close. Want a hint?";

  switch (body.kind) {
    case "prose":
      return "Want me to put this another way?";
    case "video":
      return "Want the short version?";
    case "interactive":
      return body.widget.kind === "mathInput" || body.widget.kind === "numeric"
        ? "Want to work it through together?"
        : "Stuck? I can break this down.";
  }
}
