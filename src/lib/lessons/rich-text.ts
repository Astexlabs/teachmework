export type Block =
  | { kind: "text"; text: string }
  | { kind: "math"; tex: string };

/**
 * Pulls $$...$$ out of a message so it can be set on its own line instead of
 * being crushed into a sentence - a fraction rendered inline is about four
 * pixels tall on a phone. Single $...$ is left alone for MathText to handle
 * inside the prose.
 */
// A model told about a json field will now and then type the json into its
// message instead of putting it in the field. That's a bug in the reply, not
// something to show somebody, so drop it. Matches our specs by their "kind" key.
const STRAY_JSON = /\{[^{}]*"kind"\s*:\s*"[^"]*"[^{}]*\}/g;

export function stripStrayJson(text: string) {
  return text.replace(STRAY_JSON, "").replace(/[ \t]{2,}/g, " ").trim();
}

// a blank line means "new bubble" - short messages read better as two beats
// than as one paragraph
// a line that is nothing but maths was meant to be displayed, whichever number
// of dollars the model reached for
const ONLY_MATH = /^\$([^$]+)\$$/;

function pushText(out: Block[], chunk: string) {
  for (const para of chunk.split(/\n\s*\n/)) {
    const text = stripStrayJson(para);
    if (!text) continue;

    const alone = ONLY_MATH.exec(text);
    out.push(alone ? { kind: "math", tex: alone[1].trim() } : { kind: "text", text });
  }
}

export function splitBlocks(src: string): Block[] {
  const out: Block[] = [];
  const display = /\$\$([\s\S]+?)\$\$/g;
  let last = 0;
  let m: RegExpExecArray | null;

  while ((m = display.exec(src))) {
    pushText(out, src.slice(last, m.index));

    const tex = m[1].trim();
    if (tex) out.push({ kind: "math", tex });

    last = display.lastIndex;
  }

  pushText(out, src.slice(last));

  // an unmatched $$ shouldn't swallow the message
  return out.length ? out : [{ kind: "text", text: src }];
}

/**
 * A one-line version for the callout by the orb. Display maths would blow that
 * little bubble apart, so drop it back to inline and let it sit in the sentence.
 */
export function previewText(src: string): string {
  return src.replace(/\$\$([\s\S]+?)\$\$/g, (_, tex: string) => `$${tex.trim()}$`);
}
