import { describe, expect, it } from "vitest";

import { checkSlide, idealResponse } from "./check";
import { gradeSlide } from "./grade";
import type { Answer, SlideBody, WidgetConfig } from "./schema";

const interactive = (widget: WidgetConfig): SlideBody => ({
  kind: "interactive",
  prompt: "pick the right one",
  widget,
});

const choice: WidgetConfig = {
  kind: "choice",
  multi: false,
  options: [
    { id: "a", label: "two" },
    { id: "b", label: "three" },
  ],
};

const ok = (body: SlideBody, answer: Answer) => ({ body, grader: { answer, xp: 5 } });

describe("idealResponse", () => {
  // every generatable widget kind has to round-trip: build the correct answer
  // from the grader, then prove gradeSlide accepts it
  const cases: [string, WidgetConfig, Answer][] = [
    ["choice", choice, { kind: "choice", correct: ["b"] }],
    [
      "hotspot",
      {
        kind: "hotspot",
        viewBox: "0 0 10 10",
        multi: true,
        regions: [
          { id: "r1", d: "M0 0h5v5H0z" },
          { id: "r2", d: "M5 0h5v5H5z" },
        ],
      },
      { kind: "choice", correct: ["r1", "r2"] },
    ],
    ["numeric", { kind: "numeric" }, { kind: "numeric", value: 8, tolerance: 0 }],
    [
      "numberLine",
      { kind: "numberLine", min: 0, max: 10, step: 1 },
      { kind: "numeric", value: 4, tolerance: 0.1 },
    ],
    [
      "mathInput numeric",
      { kind: "mathInput" },
      { kind: "numeric", value: 12, tolerance: 0 },
    ],
    [
      "mathInput predicate",
      { kind: "mathInput" },
      {
        kind: "predicate",
        test: { kind: "exprEquals", expr: "2*x", vars: ["x"], tolerance: 0.001 },
      },
    ],
    [
      "numeric predicate without vars",
      { kind: "numeric" },
      {
        kind: "predicate",
        test: { kind: "exprEquals", expr: "2^3", vars: [], tolerance: 0.001 },
      },
    ],
    [
      "order",
      {
        kind: "order",
        items: [
          { id: "x", label: "first" },
          { id: "y", label: "second" },
        ],
      },
      { kind: "order", sequence: ["y", "x"] },
    ],
    [
      "match",
      {
        kind: "match",
        lefts: [{ id: "l1", label: "2^3" }],
        rights: [{ id: "r1", label: "8" }],
      },
      { kind: "match", pairs: [{ left: "l1", right: "r1" }] },
    ],
    [
      "dragToSlot",
      {
        kind: "dragToSlot",
        slots: [{ id: "s1", label: "base" }],
        tokens: [{ id: "t1", label: "2" }],
      },
      { kind: "match", pairs: [{ left: "s1", right: "t1" }] },
    ],
    [
      "blanks",
      {
        kind: "blanks",
        rows: [[{ kind: "text", text: "2^3 = " }, { kind: "blank", id: "b1" }]],
        bank: [{ id: "k1", label: "8" }],
      },
      { kind: "match", pairs: [{ left: "b1", right: "k1" }] },
    ],
    [
      "partition",
      {
        kind: "partition",
        cells: [
          { id: "c1", x: 0, y: 0, w: 0.5, h: 1 },
          { id: "c2", x: 0.5, y: 0, w: 0.5, h: 1 },
        ],
      },
      { kind: "partition", targetArea: 0.5, tolerance: 0.01 },
    ],
  ];

  it.each(cases)("%s round-trips through gradeSlide", (_name, widget, answer) => {
    const res = idealResponse(widget, answer);
    expect(res).not.toBeNull();
    expect(gradeSlide(widget, answer, res!)).toBe(true);
  });

  it("refuses an answer kind the widget can't be graded by", () => {
    expect(idealResponse(choice, { kind: "numeric", value: 1, tolerance: 0 })).toBeNull();
  });

  it("can't resolve a variable expression down to a number", () => {
    const answer: Answer = {
      kind: "predicate",
      test: { kind: "exprEquals", expr: "2*x", vars: ["x"], tolerance: 0.01 },
    };
    expect(idealResponse({ kind: "numeric" }, answer)).toBeNull();
  });
});

describe("checkSlide", () => {
  it("passes a well-formed slide", () => {
    expect(checkSlide(ok(interactive(choice), { kind: "choice", correct: ["b"] }))).toEqual([]);
  });

  it("passes prose with no grader", () => {
    expect(checkSlide({ body: { kind: "prose", text: "powers repeat multiplication" } })).toEqual([]);
  });

  it("catches an answer naming an option that doesn't exist", () => {
    const out = checkSlide(ok(interactive(choice), { kind: "choice", correct: ["zzz"] }));
    expect(out.join(" ")).toMatch(/don't exist/);
  });

  it("catches multiple correct options on a single-select widget", () => {
    const out = checkSlide(ok(interactive(choice), { kind: "choice", correct: ["a", "b"] }));
    expect(out.join(" ")).toMatch(/more than one correct/);
  });

  it("catches a grader that doesn't fit the widget", () => {
    const out = checkSlide(ok(interactive(choice), { kind: "numeric", value: 3, tolerance: 0 }));
    expect(out.join(" ")).toMatch(/can't be graded by/);
  });

  it("catches duplicate ids", () => {
    const dupe: WidgetConfig = {
      kind: "choice",
      multi: false,
      options: [
        { id: "a", label: "one" },
        { id: "a", label: "two" },
      ],
    };
    const out = checkSlide(ok(interactive(dupe), { kind: "choice", correct: ["a"] }));
    expect(out.join(" ")).toMatch(/duplicate widget ids/);
  });

  it("catches an interactive slide with no grader", () => {
    const out = checkSlide({ body: interactive(choice) });
    expect(out.join(" ")).toMatch(/needs a grader/);
  });

  it("catches an order answer that isn't a permutation", () => {
    const widget: WidgetConfig = {
      kind: "order",
      items: [
        { id: "x", label: "a" },
        { id: "y", label: "b" },
      ],
    };
    const out = checkSlide(ok(interactive(widget), { kind: "order", sequence: ["x"] }));
    expect(out.join(" ")).toMatch(/permutation/);
  });

  it("catches a match answer that leaves a slot unfilled", () => {
    const widget: WidgetConfig = {
      kind: "match",
      lefts: [
        { id: "l1", label: "2^3" },
        { id: "l2", label: "3^2" },
      ],
      rights: [
        { id: "r1", label: "8" },
        { id: "r2", label: "9" },
      ],
    };
    const out = checkSlide(
      ok(interactive(widget), { kind: "match", pairs: [{ left: "l1", right: "r1" }] }),
    );
    expect(out.join(" ")).toMatch(/every slot/);
  });

  it("catches an unparseable expression", () => {
    const out = checkSlide(
      ok(interactive({ kind: "mathInput" }), {
        kind: "predicate",
        test: { kind: "exprEquals", expr: "2 +* ", vars: [], tolerance: 0.01 },
      }),
    );
    expect(out.join(" ")).toMatch(/can't parse expression/);
  });

  it("catches a variable expression on a plain numeric widget", () => {
    const out = checkSlide(
      ok(interactive({ kind: "numeric" }), {
        kind: "predicate",
        test: { kind: "exprEquals", expr: "2*x", vars: ["x"], tolerance: 0.01 },
      }),
    );
    expect(out.join(" ")).toMatch(/needs a mathInput widget/);
  });

  it("rejects video", () => {
    const out = checkSlide({ body: { kind: "video", url: "https://x/y" } });
    expect(out.join(" ")).toMatch(/can't be generated/);
  });

  it("catches a grader whose own answer fails grading", () => {
    // tolerance can't absorb the gap between the stated target and any real
    // combination of cells
    const widget: WidgetConfig = {
      kind: "partition",
      cells: [{ id: "c1", x: 0, y: 0, w: 0.5, h: 1 }],
    };
    const out = checkSlide(
      ok(interactive(widget), { kind: "partition", targetArea: 0.77, tolerance: 0.001 }),
    );
    expect(out.join(" ")).toMatch(/couldn't work out a correct answer/);
  });
});
