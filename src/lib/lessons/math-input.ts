/**
 * Keys insert a template rather than a character, so tapping the fraction key
 * lands the caret inside the numerator instead of after the whole thing. $1 is
 * where the caret goes, or what a selection gets wrapped in; $2 is the next stop.
 */
export type MathKey = { label: string; tpl: string; hint: string };

export const MATH_KEYS: MathKey[] = [
  { label: "a⁄b", tpl: "\\frac{$1}{$2}", hint: "fraction" },
  { label: "xⁿ", tpl: "^{$1}", hint: "power" },
  { label: "xₙ", tpl: "_{$1}", hint: "subscript" },
  { label: "√", tpl: "\\sqrt{$1}", hint: "square root" },
  { label: "( )", tpl: "($1)", hint: "brackets" },
  { label: "π", tpl: "\\pi", hint: "pi" },
  { label: "×", tpl: "\\times", hint: "times" },
  { label: "÷", tpl: "\\div", hint: "divide" },
  { label: "≤", tpl: "\\le", hint: "less than or equal" },
  { label: "≥", tpl: "\\ge", hint: "greater than or equal" },
  { label: "≠", tpl: "\\neq", hint: "not equal" },
  { label: "∞", tpl: "\\infty", hint: "infinity" },
  { label: "$x$", tpl: "\\($1\\)", hint: "inline maths" },
  { label: "[ ]", tpl: "\\[$1\\]", hint: "maths on its own line" },
];

type Slot = { at: number; filled: boolean };

/** Where the caret should sit, and the text, after tapping a key. */
export function applyKey(
  value: string,
  start: number,
  end: number,
  tpl: string,
): { value: string; caret: number } {
  const picked = value.slice(start, end);
  const slots: Slot[] = [];
  let body = "";

  for (let i = 0; i < tpl.length; i++) {
    const next = tpl[i + 1];
    if (tpl[i] === "$" && (next === "1" || next === "2")) {
      const fill = next === "1" ? picked : "";
      slots.push({ at: body.length, filled: fill.length > 0 });
      body += fill;
      i++;
      continue;
    }
    body += tpl[i];
  }

  const open = slots.find((s) => !s.filled);
  return {
    value: value.slice(0, start) + body + value.slice(end),
    caret: start + (open ? open.at : body.length),
  };
}

const DELIM = /^\\[([]/;
const NEEDS_MATH = /\\|[\^_]/;

/** Unclosed \( or \[ before the caret means we're already writing maths. */
export function insideMath(value: string, at: number) {
  const before = value.slice(0, at);
  const opens = (before.match(/\\[([]/g) ?? []).length;
  const closes = (before.match(/\\[)\]]/g) ?? []).length;
  return opens > closes;
}

/**
 * Latex only renders once it's delimited, so a key pressed in the middle of a
 * sentence brings its own \( \) along. Inside maths already, or a delimiter key
 * itself, it goes in bare - nesting delimiters renders nothing.
 */
export function keyFor(tpl: string, value: string, at: number) {
  if (DELIM.test(tpl) || !NEEDS_MATH.test(tpl) || insideMath(value, at)) return tpl;
  return `\\(${tpl}\\)`;
}

const MATHY = /\\(?:frac|sqrt|pi|times|div|le|ge|neq|infty|\(|\[)|[_^]/;

/** Worth showing a typeset preview - they've written something latex-shaped. */
export const hasMath = (src: string) => MATHY.test(src);

const FN = /\b(sqrt|abs|sin|cos|tan|ln|log|exp)\(/;

/**
 * Our own expression syntax as latex, for the preview under the answer field.
 * sqrt(9) has to become \sqrt{9} - \sqrt(9) is not valid latex and renders as a
 * bare root sign next to a bracket.
 */
export function exprToLatex(src: string): string {
  let out = "";
  let rest = src;

  while (rest) {
    const m = FN.exec(rest);
    if (!m) {
      out += rest;
      break;
    }

    out += rest.slice(0, m.index);
    const name = m[1];
    const from = m.index + m[0].length;

    // walk to the bracket that closes this call so nested ones survive
    let depth = 1;
    let i = from;
    while (i < rest.length && depth > 0) {
      if (rest[i] === "(") depth++;
      if (rest[i] === ")") depth--;
      i++;
    }

    const inner = rest.slice(from, depth === 0 ? i - 1 : i);
    const wrap = name === "sqrt" ? "\\sqrt" : name === "abs" ? "\\left|" : `\\${name}`;

    if (name === "abs") out += `\\left|${exprToLatex(inner)}\\right|`;
    else if (name === "sqrt") out += `${wrap}{${exprToLatex(inner)}}`;
    else out += `${wrap}\\left(${exprToLatex(inner)}\\right)`;

    rest = rest.slice(depth === 0 ? i : rest.length);
  }

  return out
    .replace(/\bpi\b/g, "\\pi ")
    .replace(/\*/g, "\\cdot ")
    .replace(/\^(\w{2,})/g, "^{$1}");
}
