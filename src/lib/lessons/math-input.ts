import { type Node, parseExpr } from "./expr";

type Slot = { at: number; filled: boolean };

/**
 * Splices a template into a value and works out where the caret should land.
 * $1 takes a selection, or is where the caret goes; $2 is the next stop.
 */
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

/**
 * Our own expression syntax as latex, for the preview under the answer field.
 * Unparseable input comes back untouched so a half-typed answer still shows.
 */
export function exprToLatex(src: string): string {
  const node = parseExpr(src);
  return node ? render(node) : src;
}
