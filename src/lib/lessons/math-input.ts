import { type Node, parseExpr } from "./expr";

/**
 * Keys insert a template rather than a character, so tapping the fraction key
 * lands the caret in the numerator instead of after the whole thing. $1 is where
 * the caret goes, or what a selection gets wrapped in; $2 is the next stop.
 *
 * These are readable symbols, not latex - the field is a plain textarea, so what
 * goes in is what the learner sees. toLatex() turns it into markup on send.
 */
export type MathKey = { label: string; tpl: string; hint: string };

export const MATH_KEYS: MathKey[] = [
  { label: "a/b", tpl: "$1/$2", hint: "fraction" },
  { label: "xⁿ", tpl: "^$1", hint: "power" },
  { label: "√", tpl: "√($1)", hint: "square root" },
  { label: "( )", tpl: "($1)", hint: "brackets" },
  { label: "π", tpl: "π", hint: "pi" },
  { label: "×", tpl: "×", hint: "times" },
  { label: "÷", tpl: "÷", hint: "divide" },
  { label: "=", tpl: "=", hint: "equals" },
  { label: "≤", tpl: "≤", hint: "less than or equal" },
  { label: "≥", tpl: "≥", hint: "greater than or equal" },
  { label: "≠", tpl: "≠", hint: "not equal" },
  { label: "∞", tpl: "∞", hint: "infinity" },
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

const MATHY = /[√π∞×÷≤≥≠=^_]|\d\s*[+\-*/]|[+\-*/]\s*\d/;

/** Worth typesetting - there's a symbol or an operator doing something. */
export const hasMath = (src: string) => MATHY.test(src);

// what the learner types, in the syntax parseExpr already understands
const TO_EXPR: Record<string, string> = {
  "√": "sqrt",
  π: "pi",
  "×": "*",
  "÷": "/",
  "−": "-",
};

const RELATION: Record<string, string> = {
  "=": "=",
  "≤": "\\le ",
  "≥": "\\ge ",
  "≠": "\\neq ",
  "<": "<",
  ">": ">",
};

const FN_LATEX: Record<string, string> = {
  sqrt: "\\sqrt",
  sin: "\\sin",
  cos: "\\cos",
  tan: "\\tan",
  ln: "\\ln",
  log: "\\log",
  exp: "\\exp",
};

const PREC = { "+": 1, "-": 1, "*": 2, "/": 2, "^": 3 } as const;

/**
 * AST to latex. Going through the parser rather than pattern-matching the text
 * is what makes a/b come out as a real fraction with the right operands - the
 * parser already knows that the denominator of 1/(x-3) is the whole bracket.
 */
function render(node: Node, outer = 0): string {
  switch (node.t) {
    case "num":
      return String(node.v);
    case "var":
      return node.name === "pi" ? "\\pi " : node.name;
    case "neg":
      return `-${render(node.x, 2)}`;
    case "fn": {
      const name = FN_LATEX[node.name] ?? `\\operatorname{${node.name}}`;
      return node.name === "sqrt"
        ? `\\sqrt{${render(node.x)}}`
        : node.name === "abs"
          ? `\\left|${render(node.x)}\\right|`
          : `${name}\\left(${render(node.x)}\\right)`;
    }
    case "bin": {
      // a fraction brings its own grouping, so neither side needs brackets
      if (node.op === "/") {
        return `\\frac{${render(node.l)}}{${render(node.r)}}`;
      }
      if (node.op === "^") {
        return `${render(node.l, 4)}^{${render(node.r)}}`;
      }

      const prec = PREC[node.op];
      const body = `${render(node.l, prec)}${node.op === "*" ? " \\cdot " : ` ${node.op} `}${render(node.r, prec + 1)}`;
      return prec < outer ? `\\left(${body}\\right)` : body;
    }
  }
}

const toExpr = (src: string) =>
  src.replace(/[√π×÷−]/g, (c) => TO_EXPR[c] ?? c);

/**
 * Our own expression syntax as latex, for the preview under the answer field.
 * Unparseable input comes back untouched so a half-typed answer still shows.
 */
export function exprToLatex(src: string): string {
  const node = parseExpr(src);
  return node ? render(node) : src;
}

/** One side of a relation, or null when it isn't maths we can read. */
function side(src: string): string | null {
  const clean = src.trim();
  if (!clean) return null;
  const node = parseExpr(toExpr(clean));
  return node ? render(node) : null;
}

const KNOWN = new Set(["sqrt", "sin", "cos", "tan", "ln", "log", "abs", "exp", "pi", "e"]);
const MATH_CHARS = /^[0-9A-Za-z_.^√π∞×÷≤≥≠=<>+\-*/()]+$/;

/**
 * Whether a word can be part of an expression. The catch is that prose words are
 * perfectly good variables to the parser - "is 1/2 right" reads as is·1/2·right -
 * so anything longer than a single letter has to be a name we recognise.
 */
function mathSafe(tok: string) {
  if (!MATH_CHARS.test(tok)) return false;
  if (hasMath(tok)) return true;
  const letters = tok.replace(/[^A-Za-z]/g, "");
  return letters.length <= 1 || KNOWN.has(letters.toLowerCase());
}

function convert(run: string): string {
  const parts = run.split(/([=≤≥≠<>])/);
  const out: string[] = [];

  for (let i = 0; i < parts.length; i += 2) {
    const rendered = side(parts[i]);
    if (rendered === null) return run;
    out.push(rendered);
    const rel = parts[i + 1];
    if (rel) out.push(RELATION[rel] ?? rel);
  }
  return `\\(${out.join(" ")}\\)`;
}

/**
 * Turns the readable notation in the composer into latex on the way out, so the
 * learner never sees a backslash but the bubble and the model get real markup.
 * Anything it can't parse is left exactly as typed - a half-finished expression
 * should go through as words, not as broken maths.
 */
export function toLatex(src: string): string {
  const bits = src.split(/(\s+)/);
  const out: string[] = [];
  let run: string[] = [];

  const flush = () => {
    if (!run.length) return;
    const joined = run.join("");
    // a run can end on the space that stopped it, and that space is prose
    const core = joined.trimEnd();
    const tail = joined.slice(core.length);

    out.push(hasMath(core) ? convert(core) : core);
    if (tail) out.push(tail);
    run = [];
  };

  for (const bit of bits) {
    if (/^\s+$/.test(bit)) {
      // whitespace only stays inside a run if the run carries on after it
      if (run.length) run.push(bit);
      else out.push(bit);
      continue;
    }
    if (mathSafe(bit)) {
      run.push(bit);
      continue;
    }
    flush();
    out.push(bit);
  }
  flush();

  return out.join("");
}
