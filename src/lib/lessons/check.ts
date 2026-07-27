import { evalExpr, parseExpr } from "./expr";
import { gradeSlide } from "./grade";
import type {
  Answer,
  Grader,
  SlideBody,
  SlideResponse,
  WidgetConfig,
  WidgetKind,
} from "./schema";

// Which answer kinds gradeSlide will actually accept for a widget. Mirrors the
// switch in grade.ts - if that switch changes this has to change with it.
const ANSWERS_FOR: Record<WidgetKind, Answer["kind"][]> = {
  choice: ["choice"],
  hotspot: ["choice"],
  partition: ["partition"],
  numeric: ["numeric", "predicate"],
  numberLine: ["numeric", "predicate"],
  mathInput: ["numeric", "predicate"],
  order: ["order"],
  match: ["match"],
  dragToSlot: ["match"],
  blanks: ["match"],
};

const ids = (widget: WidgetConfig): string[] => {
  switch (widget.kind) {
    case "choice":
      return widget.options.map((o) => o.id);
    case "hotspot":
      return widget.regions.map((r) => r.id);
    case "partition":
      return widget.cells.map((c) => c.id);
    case "order":
      return widget.items.map((i) => i.id);
    case "match":
      return [...widget.lefts, ...widget.rights].map((l) => l.id);
    case "dragToSlot":
      return [...widget.tokens, ...widget.slots].map((l) => l.id);
    case "blanks":
      return [
        ...widget.rows.flat().filter((c) => c.kind === "blank").map((c) => c.id),
        ...widget.bank.map((b) => b.id),
      ];
    case "numeric":
    case "numberLine":
    case "mathInput":
      return [];
  }
};

// left side of a pair answer -> the thing being filled in, right side -> what
// fills it. blanks/dragToSlot flip which list is which, hence the split.
const pairSides = (widget: WidgetConfig) => {
  switch (widget.kind) {
    case "match":
      return { left: widget.lefts.map((l) => l.id), right: widget.rights.map((r) => r.id) };
    case "dragToSlot":
      return { left: widget.slots.map((s) => s.id), right: widget.tokens.map((t) => t.id) };
    case "blanks":
      return {
        left: widget.rows.flat().filter((c) => c.kind === "blank").map((c) => c.id),
        right: widget.bank.map((b) => b.id),
      };
    default:
      return null;
  }
};

// Greedy pick of cells that hits targetArea. Grid partitions are all equal area
// so this lands exactly; odd layouts may not, and then the slide is unsolvable
// and we want to know.
function partitionPick(widget: Extract<WidgetConfig, { kind: "partition" }>, target: number, tol: number) {
  const cells = [...widget.cells].sort((a, b) => b.w * b.h - a.w * a.h);
  const picked: string[] = [];
  let area = 0;
  for (const c of cells) {
    if (area + c.w * c.h <= target + tol + 1e-9) {
      picked.push(c.id);
      area += c.w * c.h;
    }
  }
  return Math.abs(area - target) <= tol + 1e-9 ? picked : null;
}

/** Builds the answer a learner would submit to get this slide right. */
export function idealResponse(widget: WidgetConfig, answer: Answer): SlideResponse | null {
  if (!ANSWERS_FOR[widget.kind].includes(answer.kind)) return null;

  if (answer.kind === "choice") return { kind: "choice", selected: answer.correct };
  if (answer.kind === "order") return { kind: "order", sequence: answer.sequence };
  if (answer.kind === "match") return { kind: "match", pairs: answer.pairs };
  if (answer.kind === "partition") {
    const picked = partitionPick(
      widget as Extract<WidgetConfig, { kind: "partition" }>,
      answer.targetArea,
      answer.tolerance,
    );
    return picked && { kind: "partition", selected: picked };
  }

  const typed = widget.kind === "mathInput";
  if (answer.kind === "numeric") {
    return typed
      ? { kind: "expression", text: String(answer.value) }
      : { kind: "numeric", value: answer.value };
  }

  // predicate: mathInput can echo the expression back, a number field has to
  // resolve it to an actual value first
  const { expr, vars } = answer.test;
  if (typed) return { kind: "expression", text: expr };
  if (vars.length > 0) return null;
  const node = parseExpr(expr);
  if (!node) return null;
  const value = evalExpr(node, {});
  return Number.isFinite(value) ? { kind: "numeric", value } : null;
}

/**
 * Everything the zod schema can't say. Returns problems, empty means good.
 * The last check is the important one - it proves the slide is solvable
 * instead of just well-shaped.
 */
export function checkSlide(slide: { body: SlideBody; grader?: Grader }): string[] {
  const problems: string[] = [];
  const { body, grader } = slide;

  if (body.kind === "prose") {
    if (!body.text.trim()) problems.push("prose slide has no text");
    if (grader) problems.push("prose slide can't have a grader");
    return problems;
  }
  if (body.kind === "video") return ["video slides can't be generated"];

  const { widget } = body;
  if (!body.prompt.trim()) problems.push("interactive slide has no prompt");

  const all = ids(widget);
  if (all.some((id) => !id.trim())) problems.push("widget has a blank id");
  const dupes = all.filter((id, i) => all.indexOf(id) !== i);
  if (dupes.length) problems.push(`duplicate widget ids: ${[...new Set(dupes)].join(", ")}`);

  if (!grader) {
    problems.push("interactive slide needs a grader");
    return problems;
  }
  if (grader.xp <= 0) problems.push("grader xp must be positive");

  const { answer } = grader;
  if (!ANSWERS_FOR[widget.kind].includes(answer.kind)) {
    problems.push(`a ${widget.kind} widget can't be graded by a ${answer.kind} answer`);
    return problems;
  }

  const known = new Set(all);
  if (answer.kind === "choice") {
    if (!answer.correct.length) problems.push("no correct option marked");
    const unknown = answer.correct.filter((id) => !known.has(id));
    if (unknown.length) problems.push(`answer names options that don't exist: ${unknown.join(", ")}`);
    const single = widget.kind === "choice" ? !widget.multi : widget.kind === "hotspot" ? !widget.multi : false;
    if (single && answer.correct.length > 1) {
      problems.push("single-select widget has more than one correct option");
    }
  }

  if (answer.kind === "order") {
    const items = ids(widget);
    if (answer.sequence.length !== items.length || answer.sequence.some((id) => !known.has(id))) {
      problems.push("order answer isn't a permutation of the widget's items");
    }
  }

  if (answer.kind === "match") {
    const sides = pairSides(widget);
    if (!answer.pairs.length) problems.push("match answer has no pairs");
    if (sides) {
      const bad = answer.pairs.filter(
        (p) => !sides.left.includes(p.left) || !sides.right.includes(p.right),
      );
      if (bad.length) problems.push("match answer references ids that don't exist");
      const filled = new Set(answer.pairs.map((p) => p.left));
      if (filled.size !== sides.left.length) problems.push("match answer doesn't fill every slot");

      // a tile only exists once, so an answer wanting it in two places can't be
      // reached however hard the learner tries
      if (widget.kind === "blanks" || widget.kind === "dragToSlot") {
        const used = answer.pairs.map((p) => p.right);
        const twice = used.filter((id, i) => used.indexOf(id) !== i);
        if (twice.length) {
          problems.push(`answer uses the same tile twice: ${[...new Set(twice)].join(", ")}`);
        }
      }
    }
  }

  if (answer.kind === "numeric") {
    if (!Number.isFinite(answer.value)) problems.push("numeric answer isn't a real number");
    if (!(answer.tolerance >= 0)) problems.push("numeric tolerance must be 0 or more");
  }

  if (answer.kind === "predicate") {
    if (!parseExpr(answer.test.expr)) problems.push(`can't parse expression: ${answer.test.expr}`);
    if (answer.test.vars.length > 0 && widget.kind !== "mathInput") {
      problems.push("an expression with variables needs a mathInput widget");
    }
  }

  if (problems.length) return problems;

  const ideal = idealResponse(widget, answer);
  if (!ideal) {
    problems.push("couldn't work out a correct answer for this slide");
  } else if (!gradeSlide(widget, answer, ideal)) {
    problems.push("the slide's own correct answer doesn't pass its grader");
  }
  return problems;
}
