import { describe, expect, it } from "vitest";

import { checkSlide } from "./check";
import { GENERATABLE_WIDGETS, genLessonSchema, genSlideSchema, type GenSlide } from "./gen-schema";
import { widgetConfig, type Grader, type SlideBody, type WidgetConfig } from "./schema";

// what the model may emit has to stay a subset of what the player can render,
// so read the real kinds off the convex validator rather than restating them
const convexKinds = widgetConfig.members.map(
  (m) => (m.fields.kind as { value: string }).value,
);

const fixture = (widget: WidgetConfig, grader: Grader): GenSlide =>
  ({ body: { kind: "interactive", prompt: "have a go", widget }, grader }) as GenSlide;

const fixtures: Record<(typeof GENERATABLE_WIDGETS)[number], GenSlide> = {
  choice: fixture(
    {
      kind: "choice",
      multi: false,
      options: [
        { id: "a", label: "6" },
        { id: "b", label: "8" },
      ],
    },
    { answer: { kind: "choice", correct: ["b"] }, xp: 5 },
  ),
  numeric: fixture({ kind: "numeric" }, { answer: { kind: "numeric", value: 8, tolerance: 0 }, xp: 5 }),
  numberLine: fixture(
    { kind: "numberLine", min: 0, max: 10, step: 1 },
    { answer: { kind: "numeric", value: 8, tolerance: 0 }, xp: 5 },
  ),
  order: fixture(
    {
      kind: "order",
      items: [
        { id: "x", label: "2" },
        { id: "y", label: "4" },
      ],
    },
    { answer: { kind: "order", sequence: ["x", "y"] }, xp: 5 },
  ),
  match: fixture(
    {
      kind: "match",
      lefts: [
        { id: "l1", label: "2^2" },
        { id: "l2", label: "2^3" },
      ],
      rights: [
        { id: "r1", label: "4" },
        { id: "r2", label: "8" },
      ],
    },
    {
      answer: {
        kind: "match",
        pairs: [
          { left: "l1", right: "r1" },
          { left: "l2", right: "r2" },
        ],
      },
      xp: 5,
    },
  ),
  dragToSlot: fixture(
    {
      kind: "dragToSlot",
      slots: [{ id: "s1", label: "answer" }],
      tokens: [
        { id: "t1", label: "8" },
        { id: "t2", label: "6" },
      ],
    },
    { answer: { kind: "match", pairs: [{ left: "s1", right: "t1" }] }, xp: 5 },
  ),
  mathInput: fixture(
    { kind: "mathInput" },
    {
      answer: {
        kind: "predicate",
        test: { kind: "exprEquals", expr: "2*x", vars: ["x"], tolerance: 0.001 },
      },
      xp: 5,
    },
  ),
  blanks: fixture(
    {
      kind: "blanks",
      rows: [[{ kind: "text", text: "2^3 = " }, { kind: "blank", id: "b1" }]],
      bank: [
        { id: "k1", label: "8" },
        { id: "k2", label: "6" },
      ],
    },
    { answer: { kind: "match", pairs: [{ left: "b1", right: "k1" }] }, xp: 5 },
  ),
};

describe("generatable subset", () => {
  it("only names widget kinds the player actually has", () => {
    expect(convexKinds).toEqual(expect.arrayContaining([...GENERATABLE_WIDGETS]));
  });

  it("is narrower than the full widget union", () => {
    expect(GENERATABLE_WIDGETS.length).toBeLessThan(convexKinds.length);
  });

  it.each(["hotspot", "partition"])("refuses to generate %s", (kind) => {
    const parsed = genSlideSchema.safeParse({
      body: { kind: "interactive", prompt: "x", widget: { kind } },
    });
    expect(parsed.success).toBe(false);
  });
});

describe("fixtures", () => {
  it.each(GENERATABLE_WIDGETS)("%s parses and passes checkSlide", (kind) => {
    const parsed = genSlideSchema.safeParse(fixtures[kind]);
    expect(parsed.success).toBe(true);
    expect(checkSlide(parsed.data as { body: SlideBody; grader?: Grader })).toEqual([]);
  });

  it("accepts a whole lesson", () => {
    const parsed = genLessonSchema.safeParse({
      title: "Powers",
      slides: [
        { body: { kind: "prose", text: "A power is repeated multiplication." } },
        fixtures.choice,
        fixtures.numeric,
        fixtures.match,
      ],
    });
    expect(parsed.success).toBe(true);
  });

  it("rejects a lesson that is too short", () => {
    expect(genLessonSchema.safeParse({ title: "Powers", slides: [fixtures.choice] }).success).toBe(false);
  });

  it("rejects a choice widget with one option", () => {
    const parsed = genSlideSchema.safeParse({
      body: {
        kind: "interactive",
        prompt: "x",
        widget: { kind: "choice", multi: false, options: [{ id: "a", label: "only" }] },
      },
      grader: { answer: { kind: "choice", correct: ["a"] }, xp: 5 },
    });
    expect(parsed.success).toBe(false);
  });
});

// compile-time drift guard: anything the model emits must slot straight into
// the shapes convex stores
const _assignable: { body: SlideBody; grader?: Grader } = {} as GenSlide;
void _assignable;
