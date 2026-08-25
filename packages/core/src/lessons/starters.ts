import type { SlideBody } from "./schema";

/**
 * First-tap options, before there's any conversation to react to. Canned on
 * purpose - there's nothing for a model to read yet, so asking one would just
 * cost a round trip to guess at the same three things.
 */
export function starters(body: SlideBody, misses: number): string[] {
  if (misses > 0) {
    return ["Why was I wrong?", "Give me a hint", "Explain it simply"];
  }

  switch (body.kind) {
    case "prose":
      return ["Say that again simply", "Give me an example", "Why does it matter?"];
    case "video":
      return ["Sum that up", "Explain it simply", "Give me an example"];
    case "interactive":
      return body.widget.kind === "mathInput" || body.widget.kind === "numeric"
        ? ["Walk me through it", "Where do I start?", "Give me a hint"]
        : ["I don't get this", "Give me a hint", "Explain it simply"];
  }
}
