/**
 * Keypad categories, following the shape Wolfram uses: one row of templates at a
 * time, swapped by the tab you're on, rather than one wall of every symbol.
 *
 * `#@` is MathLive's "put the thing left of the caret in here", `#?` is an empty
 * slot - so tapping a template with something already selected wraps it.
 */
type Row = { latex: string; class?: string }[];

const layer = (id: string, rows: Row[]) => ({
  id,
  rows: rows.map((row) =>
    row.map((key) => ({ latex: key.latex, class: key.class ?? "" })),
  ),
});

const BASICS: Row = [
  { latex: "\\frac{#@}{#?}" },
  { latex: "#@^{#?}" },
  { latex: "\\sqrt{#0}" },
  { latex: "\\sqrt[3]{#0}" },
  { latex: "\\sqrt[#?]{#0}" },
  { latex: "#@_{#?}" },
  { latex: "\\left|#0\\right|" },
  { latex: "(#0)" },
];

const CALCULUS: Row = [
  { latex: "\\frac{d}{d#?}" },
  { latex: "\\frac{d^2}{d#?^2}" },
  { latex: "\\frac{\\partial}{\\partial #?}" },
  { latex: "\\frac{\\partial^2}{\\partial #?^2}" },
  { latex: "\\int #0" },
  { latex: "\\int_{#?}^{#?} #0" },
  { latex: "\\sum_{#?}^{#?} #0" },
  { latex: "\\lim_{#? \\to #?} #0" },
];

const TRIG: Row = [
  { latex: "\\pi" },
  { latex: "^\\circ" },
  { latex: "\\sin(#0)" },
  { latex: "\\cos(#0)" },
  { latex: "\\tan(#0)" },
  { latex: "\\ln(#0)" },
  { latex: "\\log(#0)" },
  { latex: "e^{#?}" },
];

const RELATIONS: Row = [
  { latex: "=" },
  { latex: "\\neq" },
  { latex: "\\le" },
  { latex: "\\ge" },
  { latex: "<" },
  { latex: ">" },
  { latex: "\\approx" },
  { latex: "\\infty" },
];

const GREEK: Row = [
  { latex: "\\alpha" },
  { latex: "\\beta" },
  { latex: "\\theta" },
  { latex: "\\lambda" },
  { latex: "\\mu" },
  { latex: "\\pi" },
  { latex: "\\sigma" },
  { latex: "\\Delta" },
];

const DIGITS: Row[] = [
  [{ latex: "7" }, { latex: "8" }, { latex: "9" }, { latex: "\\div" }],
  [{ latex: "4" }, { latex: "5" }, { latex: "6" }, { latex: "\\times" }],
  [{ latex: "1" }, { latex: "2" }, { latex: "3" }, { latex: "-" }],
  [{ latex: "0" }, { latex: "." }, { latex: "x" }, { latex: "+" }],
];

export const MATH_LAYOUTS = [
  {
    label: "123",
    tooltip: "numbers",
    layers: [layer("nums", DIGITS)],
  },
  {
    label: "√",
    tooltip: "powers and roots",
    layers: [layer("basics", [BASICS.slice(0, 4), BASICS.slice(4)])],
  },
  {
    label: "∫",
    tooltip: "calculus",
    layers: [layer("calc", [CALCULUS.slice(0, 4), CALCULUS.slice(4)])],
  },
  {
    label: "sin",
    tooltip: "functions",
    layers: [layer("trig", [TRIG.slice(0, 4), TRIG.slice(4)])],
  },
  {
    label: "=",
    tooltip: "relations",
    layers: [layer("rel", [RELATIONS.slice(0, 4), RELATIONS.slice(4)])],
  },
  {
    label: "αω",
    tooltip: "greek",
    layers: [layer("greek", [GREEK.slice(0, 4), GREEK.slice(4)])],
  },
];
