export type Node =
  | { t: "num"; v: number }
  | { t: "var"; name: string }
  | { t: "bin"; op: "+" | "-" | "*" | "/" | "^"; l: Node; r: Node }
  | { t: "neg"; x: Node }
  | { t: "fn"; name: string; x: Node };

const FNS: Record<string, (n: number) => number> = {
  sqrt: Math.sqrt,
  sin: Math.sin,
  cos: Math.cos,
  tan: Math.tan,
  ln: Math.log,
  log: Math.log10,
  abs: Math.abs,
  exp: Math.exp,
};

const CONSTS: Record<string, number> = { pi: Math.PI, e: Math.E };

type Tok = { k: "num" | "id" | "op"; s: string };

function lex(src: string): Tok[] | null {
  const out: Tok[] = [];
  let i = 0;
  const clean = src.replace(/\s+/g, "").replace(/−/g, "-").replace(/×/g, "*");
  while (i < clean.length) {
    const c = clean[i];
    if (/[0-9.]/.test(c)) {
      const m = /^[0-9]*\.?[0-9]+/.exec(clean.slice(i));
      if (!m) return null;
      out.push({ k: "num", s: m[0] });
      i += m[0].length;
    } else if (/[a-z]/i.test(c)) {
      const m = /^[a-z]+/i.exec(clean.slice(i))!;
      out.push({ k: "id", s: m[0].toLowerCase() });
      i += m[0].length;
    } else if ("+-*/^()".includes(c)) {
      out.push({ k: "op", s: c });
      i++;
    } else {
      return null;
    }
  }
  return out;
}

export function parseExpr(src: string): Node | null {
  const toks = lex(src);
  if (!toks || toks.length === 0) return null;
  let p = 0;
  const peek = () => toks[p];
  const eat = (s: string) => {
    if (peek()?.k === "op" && peek().s === s) { p++; return true; }
    return false;
  };

  const startsAtom = () => {
    const t = peek();
    if (!t) return false;
    return t.k === "num" || t.k === "id" || (t.k === "op" && t.s === "(");
  };

  function atom(): Node | null {
    const t = peek();
    if (!t) return null;
    if (t.k === "num") { p++; return { t: "num", v: Number(t.s) }; }
    if (t.k === "id") {
      p++;
      if (FNS[t.s] && eat("(")) {
        const inner = expr();
        if (!inner || !eat(")")) return null;
        return { t: "fn", name: t.s, x: inner };
      }
      if (FNS[t.s]) return null;
      return { t: "var", name: t.s };
    }
    if (eat("(")) {
      const inner = expr();
      if (!inner || !eat(")")) return null;
      return inner;
    }
    return null;
  }

  function power(): Node | null {
    const base = atom();
    if (!base) return null;
    if (eat("^")) {
      const rhs = unary();
      if (!rhs) return null;
      return { t: "bin", op: "^", l: base, r: rhs };
    }
    return base;
  }

  function unary(): Node | null {
    if (eat("-")) {
      const x = unary();
      return x ? { t: "neg", x } : null;
    }
    if (eat("+")) return unary();
    return power();
  }

  function term(): Node | null {
    let l = unary();
    if (!l) return null;
    for (;;) {
      if (eat("*")) {
        const r = unary();
        if (!r) return null;
        l = { t: "bin", op: "*", l, r };
      } else if (eat("/")) {
        const r = unary();
        if (!r) return null;
        l = { t: "bin", op: "/", l, r };
      } else if (startsAtom()) {
        // implicit multiplication: 2x, 3(x+1), 2sqrt(x)
        const r = unary();
        if (!r) return null;
        l = { t: "bin", op: "*", l, r };
      } else {
        return l;
      }
    }
  }

  function expr(): Node | null {
    let l = term();
    if (!l) return null;
    for (;;) {
      if (eat("+")) {
        const r = term();
        if (!r) return null;
        l = { t: "bin", op: "+", l, r };
      } else if (eat("-")) {
        const r = term();
        if (!r) return null;
        l = { t: "bin", op: "-", l, r };
      } else {
        return l;
      }
    }
  }

  const out = expr();
  return out && p === toks.length ? out : null;
}

export function evalExpr(n: Node, env: Record<string, number>): number {
  switch (n.t) {
    case "num":
      return n.v;
    case "var":
      return n.name in env ? env[n.name] : (CONSTS[n.name] ?? Number.NaN);
    case "neg":
      return -evalExpr(n.x, env);
    case "fn":
      return FNS[n.name](evalExpr(n.x, env));
    case "bin": {
      const a = evalExpr(n.l, env);
      const b = evalExpr(n.r, env);
      if (n.op === "+") return a + b;
      if (n.op === "-") return a - b;
      if (n.op === "*") return a * b;
      if (n.op === "/") return b === 0 ? Number.NaN : a / b;
      return Math.pow(a, b);
    }
  }
}

// offsets are deliberately un-round so samples don't all land on the integers
// where two different functions are most likely to agree by accident
const SAMPLES = Array.from({ length: 21 }, (_, i) => -3.7 + i * 0.41);

// Equivalence by sampling, not by symbolic proof: good enough to accept 2/4 for
// 1/2 or 1+x*x for x^2+1, and no learner is hand-crafting a function that
// agrees at 21 points and diverges elsewhere.
export function exprEquiv(
  a: string,
  b: string,
  vars: string[],
  tolerance: number,
): boolean {
  const A = parseExpr(a);
  const B = parseExpr(b);
  if (!A || !B) return false;

  const near = (x: number, y: number) =>
    Math.abs(x - y) <= tolerance * Math.max(1, Math.abs(y)) + 1e-9;

  if (vars.length === 0) {
    const va = evalExpr(A, {});
    const vb = evalExpr(B, {});
    return Number.isFinite(va) && Number.isFinite(vb) && near(va, vb);
  }

  let checked = 0;
  for (const t of SAMPLES) {
    const env: Record<string, number> = {};
    vars.forEach((v, i) => (env[v] = t + i * 0.37));
    const va = evalExpr(A, env);
    const vb = evalExpr(B, env);
    const fa = Number.isFinite(va);
    const fb = Number.isFinite(vb);
    if (!fa && !fb) continue;
    if (fa !== fb) return false;
    if (!near(va, vb)) return false;
    checked++;
  }
  return checked >= 5;
}
