import { exprEquiv } from "./expr";
import type { Answer, SlideResponse, WidgetConfig } from "./schema";

const sameSet = (a: string[], b: string[]) => {
  const left = new Set(a);
  const right = new Set(b);
  if (left.size !== right.size) return false;
  for (const id of left) if (!right.has(id)) return false;
  return true;
};

// epsilon so a value sitting exactly on the tolerance isn't failed by float
// drift (|0.51 - 0.5| lands at 0.010000000000000009)
const close = (a: number, b: number, tolerance: number) =>
  Number.isFinite(a) && Math.abs(a - b) <= tolerance + 1e-9;

const pairKey = (p: { left: string; right: string }) => `${p.left}>${p.right}`;

const gradeChoice = (multi: boolean, answer: Answer, res: SlideResponse) => {
  if (answer.kind !== "choice" || res.kind !== "choice") return false;
  if (!multi && new Set(res.selected).size > 1) return false;
  return sameSet(res.selected, answer.correct);
};

// a typed answer can arrive as a number (numeric/numberLine) or as text
// (mathInput); either can be graded literally or by predicate
const gradeTyped = (answer: Answer, res: SlideResponse) => {
  const text =
    res.kind === "expression"
      ? res.text
      : res.kind === "numeric" && Number.isFinite(res.value)
        ? String(res.value)
        : null;

  if (answer.kind === "predicate") {
    if (text === null) return false;
    const { expr, vars, tolerance } = answer.test;
    return exprEquiv(text, expr, vars, tolerance);
  }
  if (answer.kind !== "numeric") return false;
  if (res.kind === "numeric") return close(res.value, answer.value, answer.tolerance);
  return exprEquiv(text ?? "", String(answer.value), [], answer.tolerance);
};

const gradePairs = (answer: Answer, res: SlideResponse) =>
  answer.kind === "match" &&
  res.kind === "match" &&
  sameSet(res.pairs.map(pairKey), answer.pairs.map(pairKey));

export function gradeSlide(
  widget: WidgetConfig,
  answer: Answer,
  res: SlideResponse,
): boolean {
  switch (widget.kind) {
    case "choice":
      return gradeChoice(widget.multi, answer, res);
    case "hotspot":
      return gradeChoice(widget.multi, answer, res);
    case "numeric":
    case "numberLine":
    case "mathInput":
      return gradeTyped(answer, res);
    case "match":
    case "dragToSlot":
    case "blanks":
      return gradePairs(answer, res);
    case "partition": {
      if (answer.kind !== "partition" || res.kind !== "partition") return false;
      // dedupe first - repeating a cell id would otherwise double its area and
      // let a hand-built payload reach the target without covering the shape
      const picked = new Set(res.selected);
      const area = widget.cells
        .filter((c) => picked.has(c.id))
        .reduce((sum, c) => sum + c.w * c.h, 0);
      return close(area, answer.targetArea, answer.tolerance);
    }
    case "order":
      return (
        answer.kind === "order" &&
        res.kind === "order" &&
        res.sequence.length === answer.sequence.length &&
        res.sequence.every((id, i) => id === answer.sequence[i])
      );
  }
}
