export type Block =
  | { kind: "text"; text: string }
  | { kind: "math"; tex: string };

// A model told about a json field will now and then type the json into its
// message instead of putting it in the field. That's a bug in the reply, not
// something to show somebody, so drop it. Matches our specs by their "kind" key.
const STRAY_JSON = /\{[^{}]*"kind"\s*:\s*"[^"]*"[^{}]*\}/g;

export function stripStrayJson(text: string) {
  return text
    .replace(STRAY_JSON, "")
    .replace(/[ \t]{2,}/g, " ")
    .trim();
}

/**
 * Models reach for markdown however plainly you ask them not to, and a stray
 * **bold** renders as literal asterisks. Only ever run this on prose - the maths
 * is pulled out first, so a latex ^ or _ never reaches it.
 *
 * The single-marker rules need a boundary on both sides or "2 * 3 * 4" loses its
 * operators and "cost_per_item" loses its underscores.
 */
const MARKDOWN: [RegExp, string][] = [
  [/\*\*([^\n*]+)\*\*/g, "$1"],
  [/__([^\n_]+)__/g, "$1"],
  [/(^|[\s(])\*([^\s*][^\n*]*?)\*(?=[\s).,;:!?]|$)/g, "$1$2"],
  [/(^|[\s(])_([^\s_][^\n_]*?)_(?=[\s).,;:!?]|$)/g, "$1$2"],
  [/`([^`\n]+)`/g, "$1"],
  [/^#{1,6}[ \t]+/gm, ""],
];

export function stripMarkdown(text: string) {
  return MARKDOWN.reduce((s, [re, to]) => s.replace(re, to), text);
}

// Both conventions, because a model writing latex reaches for either. $$..$$ and
// \[..\] mean display; $..$ and \(..\) mean inline. Katex's own auto-render
// leaves bare $ out of its defaults (it collides with currency), so we take it
// but only ever inside a message we already know is prose.
const DISPLAY = /\$\$([\s\S]+?)\$\$|\\\[([\s\S]+?)\\\]/g;
const INLINE = /\$([^$\n]+)\$|\\\(([^\n]+?)\\\)/g;
const ONLY_MATH = /^(?:\$([^$]+)\$|\\\((.+)\\\))$/;

/**
 * Maths that reads badly at body size: anything stacked, rooted, or making a
 * claim. A bare symbol or a short expression stays in the sentence - lifting
 * every $x$ onto its own line would shatter the prose around it.
 */
const TALL = /[=<>^_]|\\(frac|dfrac|tfrac|sqrt|int|sum|prod|lim|binom|le|ge|neq|approx)\b/;

export function looksLikeEquation(tex: string) {
  return TALL.test(tex);
}

const ORPHAN = /^\s*([,;:?.!]+)\s*/;

/**
 * Lifting an equation out of the middle of a sentence leaves the punctuation
 * that ended that sentence stranded at the front of the next fragment - the
 * "? What do you get" problem. The equation on its own line is already the
 * break that punctuation was doing, so drop it; unless it's all that's left, in
 * which case put it back on the sentence it belongs to rather than lose it.
 */
const addText = (out: Block[], raw: string) => {
  const orphan = ORPHAN.exec(raw);
  const text = raw.replace(ORPHAN, "").trim();

  if (text) {
    out.push({ kind: "text", text });
    return;
  }

  if (!orphan) return;
  // at(-1) is the equation we just lifted, so walk back past it to the sentence
  for (let i = out.length - 1; i >= 0; i--) {
    const block = out[i];
    if (block.kind === "text") {
      block.text += orphan[1];
      return;
    }
  }
};

const addMath = (out: Block[], tex: string) => {
  const clean = tex.trim();
  if (clean) out.push({ kind: "math", tex: clean });
};

function pushParagraph(out: Block[], para: string) {
  const alone = ONLY_MATH.exec(para);
  if (alone) {
    addMath(out, alone[1] ?? alone[2]);
    return;
  }

  let last = 0;
  let m: RegExpExecArray | null;
  INLINE.lastIndex = 0;

  while ((m = INLINE.exec(para))) {
    const tex = (m[1] ?? m[2]).trim();
    if (!looksLikeEquation(tex)) continue;

    addText(out, para.slice(last, m.index));
    addMath(out, tex);
    last = INLINE.lastIndex;
  }

  addText(out, para.slice(last));
}

// a blank line means "new bubble" - short messages read better as two beats
// than as one paragraph
function pushText(out: Block[], chunk: string) {
  for (const para of chunk.split(/\n\s*\n/)) {
    const text = stripMarkdown(stripStrayJson(para));
    if (text) pushParagraph(out, text);
  }
}

/**
 * Splits a message into the bits that go in prose and the equations that get a
 * line of their own. A fraction rendered inline is about four pixels tall on a
 * phone, so anything stacked gets lifted whether the model marked it up as
 * display maths or not.
 */
export function splitBlocks(src: string): Block[] {
  const out: Block[] = [];
  let last = 0;
  let m: RegExpExecArray | null;
  DISPLAY.lastIndex = 0;

  while ((m = DISPLAY.exec(src))) {
    pushText(out, src.slice(last, m.index));
    addMath(out, m[1] ?? m[2]);
    last = DISPLAY.lastIndex;
  }

  pushText(out, src.slice(last));

  // an unmatched delimiter shouldn't swallow the message
  return out.length ? out : [{ kind: "text", text: src }];
}

/**
 * A one-line version for the callout by the orb. Display maths would blow that
 * little bubble apart, so drop it back to inline and let it sit in the sentence.
 */
export function previewText(src: string): string {
  return src
    .replace(/\$\$([\s\S]+?)\$\$/g, (_, tex: string) => `$${tex.trim()}$`)
    .replace(/\\\[([\s\S]+?)\\\]/g, (_, tex: string) => `$${tex.trim()}$`)
    .replace(/\\\(([^\n]+?)\\\)/g, (_, tex: string) => `$${tex.trim()}$`);
}
