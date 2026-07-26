import { describe, expect, it } from "vitest";

import { gradeSlide } from "./grade";
import type { Answer, SlideResponse, WidgetConfig } from "./schema";

// the shape from the screenshots: a half-height band on top, two quarters below
const halfShape: WidgetConfig = {
  kind: "partition",
  cells: [
    { id: "top", x: 0, y: 0, w: 1, h: 0.5 },
    { id: "bl", x: 0, y: 0.5, w: 0.5, h: 0.5 },
    { id: "br", x: 0.5, y: 0.5, w: 0.5, h: 0.5 },
  ],
};
const halfAnswer: Answer = {
  kind: "partition",
  targetArea: 0.5,
  tolerance: 0.001,
};
const partition = (selected: string[]): SlideResponse => ({
  kind: "partition",
  selected,
});

describe("gradeSlide / partition", () => {
  it("accepts the top band as half the shape", () => {
    expect(gradeSlide(halfShape, halfAnswer, partition(["top"]))).toBe(true);
  });

  it("accepts a different cell set covering the same area", () => {
    expect(gradeSlide(halfShape, halfAnswer, partition(["bl", "br"]))).toBe(
      true,
    );
  });

  it("rejects a single quarter", () => {
    expect(gradeSlide(halfShape, halfAnswer, partition(["bl"]))).toBe(false);
  });

  it("rejects the whole shape", () => {
    expect(
      gradeSlide(halfShape, halfAnswer, partition(["top", "bl", "br"])),
    ).toBe(false);
  });

  it("does not let a repeated cell id count its area twice", () => {
    expect(gradeSlide(halfShape, halfAnswer, partition(["bl", "bl"]))).toBe(
      false,
    );
  });

  it("ignores cell ids that are not in the shape", () => {
    expect(gradeSlide(halfShape, halfAnswer, partition(["top", "nope"]))).toBe(
      true,
    );
  });
});

const choiceWidget: WidgetConfig = {
  kind: "choice",
  multi: false,
  options: [
    { id: "a", label: "One half" },
    { id: "b", label: "One third" },
  ],
};
const choiceAnswer: Answer = { kind: "choice", correct: ["a"] };

describe("gradeSlide / choice", () => {
  it("accepts the correct option", () => {
    expect(
      gradeSlide(choiceWidget, choiceAnswer, {
        kind: "choice",
        selected: ["a"],
      }),
    ).toBe(true);
  });

  it("rejects the wrong option", () => {
    expect(
      gradeSlide(choiceWidget, choiceAnswer, {
        kind: "choice",
        selected: ["b"],
      }),
    ).toBe(false);
  });

  it("rejects picking everything on a single-answer widget", () => {
    expect(
      gradeSlide(choiceWidget, choiceAnswer, {
        kind: "choice",
        selected: ["a", "b"],
      }),
    ).toBe(false);
  });

  it("accepts either order when the widget is multi-select", () => {
    const multi: WidgetConfig = { ...choiceWidget, multi: true };
    const both: Answer = { kind: "choice", correct: ["a", "b"] };
    expect(
      gradeSlide(multi, both, { kind: "choice", selected: ["b", "a"] }),
    ).toBe(true);
  });
});

const numericWidget: WidgetConfig = { kind: "numeric", unit: "cm" };
const numericAnswer: Answer = { kind: "numeric", value: 0.5, tolerance: 0.01 };

describe("gradeSlide / numeric", () => {
  it("accepts the exact value", () => {
    expect(
      gradeSlide(numericWidget, numericAnswer, { kind: "numeric", value: 0.5 }),
    ).toBe(true);
  });

  it("accepts a value on the tolerance boundary", () => {
    expect(
      gradeSlide(numericWidget, numericAnswer, { kind: "numeric", value: 0.51 }),
    ).toBe(true);
  });

  it("rejects a value just past the tolerance", () => {
    expect(
      gradeSlide(numericWidget, numericAnswer, { kind: "numeric", value: 0.52 }),
    ).toBe(false);
  });

  it("rejects an unanswered NaN", () => {
    expect(
      gradeSlide(numericWidget, numericAnswer, {
        kind: "numeric",
        value: Number.NaN,
      }),
    ).toBe(false);
  });
});

const orderWidget: WidgetConfig = {
  kind: "order",
  items: [
    { id: "q", label: "1/4" },
    { id: "h", label: "1/2" },
    { id: "w", label: "1" },
  ],
};
const orderAnswer: Answer = { kind: "order", sequence: ["q", "h", "w"] };

describe("gradeSlide / order", () => {
  it("accepts the exact sequence", () => {
    expect(
      gradeSlide(orderWidget, orderAnswer, {
        kind: "order",
        sequence: ["q", "h", "w"],
      }),
    ).toBe(true);
  });

  it("rejects a swapped sequence", () => {
    expect(
      gradeSlide(orderWidget, orderAnswer, {
        kind: "order",
        sequence: ["h", "q", "w"],
      }),
    ).toBe(false);
  });

  it("rejects a short sequence", () => {
    expect(
      gradeSlide(orderWidget, orderAnswer, {
        kind: "order",
        sequence: ["q", "h"],
      }),
    ).toBe(false);
  });
});

const matchWidget: WidgetConfig = {
  kind: "match",
  lefts: [
    { id: "l1", label: "1/2" },
    { id: "l2", label: "1/4" },
  ],
  rights: [
    { id: "r1", label: "Half" },
    { id: "r2", label: "Quarter" },
  ],
};
const matchAnswer: Answer = {
  kind: "match",
  pairs: [
    { left: "l1", right: "r1" },
    { left: "l2", right: "r2" },
  ],
};

describe("gradeSlide / match", () => {
  it("accepts the right pairs in any order", () => {
    expect(
      gradeSlide(matchWidget, matchAnswer, {
        kind: "match",
        pairs: [
          { left: "l2", right: "r2" },
          { left: "l1", right: "r1" },
        ],
      }),
    ).toBe(true);
  });

  it("rejects crossed pairs", () => {
    expect(
      gradeSlide(matchWidget, matchAnswer, {
        kind: "match",
        pairs: [
          { left: "l1", right: "r2" },
          { left: "l2", right: "r1" },
        ],
      }),
    ).toBe(false);
  });

  it("rejects a partial answer", () => {
    expect(
      gradeSlide(matchWidget, matchAnswer, {
        kind: "match",
        pairs: [{ left: "l1", right: "r1" }],
      }),
    ).toBe(false);
  });
});

describe("gradeSlide / numberLine", () => {
  const line: WidgetConfig = { kind: "numberLine", min: 0, max: 4, step: 0.25 };

  it("accepts the marked value", () => {
    expect(
      gradeSlide(line, { kind: "numeric", value: 2.5, tolerance: 0 }, {
        kind: "numeric",
        value: 2.5,
      }),
    ).toBe(true);
  });

  it("rejects a neighbouring notch", () => {
    expect(
      gradeSlide(line, { kind: "numeric", value: 2.5, tolerance: 0 }, {
        kind: "numeric",
        value: 2.75,
      }),
    ).toBe(false);
  });

  it("rejects an unplaced marker", () => {
    expect(
      gradeSlide(line, { kind: "numeric", value: 2.5, tolerance: 0 }, {
        kind: "numeric",
        value: Number.NaN,
      }),
    ).toBe(false);
  });
});

describe("gradeSlide / hotspot", () => {
  const regions: WidgetConfig = {
    kind: "hotspot",
    viewBox: "0 0 100 100",
    multi: true,
    regions: [
      { id: "r1", d: "M0 0h50v50H0z" },
      { id: "r2", d: "M50 0h50v50H50z" },
      { id: "r3", d: "M0 50h50v50H0z" },
    ],
  };
  const answer: Answer = { kind: "choice", correct: ["r1", "r3"] };

  it("accepts the right regions in any tap order", () => {
    expect(
      gradeSlide(regions, answer, { kind: "choice", selected: ["r3", "r1"] }),
    ).toBe(true);
  });

  it("rejects a partial selection", () => {
    expect(
      gradeSlide(regions, answer, { kind: "choice", selected: ["r1"] }),
    ).toBe(false);
  });

  it("rejects tapping everything", () => {
    expect(
      gradeSlide(regions, answer, {
        kind: "choice",
        selected: ["r1", "r2", "r3"],
      }),
    ).toBe(false);
  });

  it("holds a single-select hotspot to one region", () => {
    const single: WidgetConfig = { ...regions, multi: false };
    expect(
      gradeSlide(single, { kind: "choice", correct: ["r1"] }, {
        kind: "choice",
        selected: ["r1", "r2"],
      }),
    ).toBe(false);
  });
});

describe("gradeSlide / dragToSlot", () => {
  const board: WidgetConfig = {
    kind: "dragToSlot",
    tokens: [
      { id: "t1", label: "2x" },
      { id: "t2", label: "cos x" },
    ],
    slots: [
      { id: "s1", label: "d/dx of x^2" },
      { id: "s2", label: "d/dx of sin x" },
    ],
  };
  const answer: Answer = {
    kind: "match",
    pairs: [
      { left: "t1", right: "s1" },
      { left: "t2", right: "s2" },
    ],
  };

  it("accepts the right placements", () => {
    expect(
      gradeSlide(board, answer, {
        kind: "match",
        pairs: [
          { left: "t2", right: "s2" },
          { left: "t1", right: "s1" },
        ],
      }),
    ).toBe(true);
  });

  it("rejects swapped placements", () => {
    expect(
      gradeSlide(board, answer, {
        kind: "match",
        pairs: [
          { left: "t1", right: "s2" },
          { left: "t2", right: "s1" },
        ],
      }),
    ).toBe(false);
  });

  it("rejects a half-filled board", () => {
    expect(
      gradeSlide(board, answer, {
        kind: "match",
        pairs: [{ left: "t1", right: "s1" }],
      }),
    ).toBe(false);
  });
});

describe("gradeSlide / blanks", () => {
  // p(-1) and p(1) are both -3, so one bank tile has to fill two blanks
  const board: WidgetConfig = {
    kind: "blanks",
    rows: [
      [
        { kind: "text", text: "$(-1,$" },
        { kind: "blank", id: "b0" },
        { kind: "text", text: "$)$" },
      ],
      [
        { kind: "text", text: "$(1,$" },
        { kind: "blank", id: "b1" },
        { kind: "text", text: "$)$" },
      ],
    ],
    bank: [
      { id: "n-3", label: "$-3$" },
      { id: "n0", label: "$0$" },
      { id: "n3", label: "$3$" },
    ],
  };
  const answer: Answer = {
    kind: "match",
    pairs: [
      { left: "n-3", right: "b0" },
      { left: "n-3", right: "b1" },
    ],
  };

  it("lets one tile fill two blanks", () => {
    expect(
      gradeSlide(board, answer, {
        kind: "match",
        pairs: [
          { left: "n-3", right: "b0" },
          { left: "n-3", right: "b1" },
        ],
      }),
    ).toBe(true);
  });

  it("rejects the right tile in only one blank", () => {
    expect(
      gradeSlide(board, answer, {
        kind: "match",
        pairs: [
          { left: "n-3", right: "b0" },
          { left: "n3", right: "b1" },
        ],
      }),
    ).toBe(false);
  });

  it("rejects a blank left empty", () => {
    expect(
      gradeSlide(board, answer, {
        kind: "match",
        pairs: [{ left: "n-3", right: "b0" }],
      }),
    ).toBe(false);
  });
});

describe("gradeSlide / mathInput with a predicate", () => {
  const input: WidgetConfig = { kind: "mathInput" };
  const derivative: Answer = {
    kind: "predicate",
    test: { kind: "exprEquals", expr: "2x", vars: ["x"], tolerance: 0 },
  };

  it("accepts any equivalent form of the answer", () => {
    for (const text of ["2x", "x + x", "2*x", "x*2"]) {
      expect(
        gradeSlide(input, derivative, { kind: "expression", text }),
      ).toBe(true);
    }
  });

  it("rejects a different function", () => {
    expect(
      gradeSlide(input, derivative, { kind: "expression", text: "x^2" }),
    ).toBe(false);
  });

  it("rejects input it cannot parse", () => {
    expect(
      gradeSlide(input, derivative, { kind: "expression", text: "2x +" }),
    ).toBe(false);
  });

  it("accepts an unsimplified constant answer", () => {
    const nine: Answer = {
      kind: "predicate",
      test: { kind: "exprEquals", expr: "9", vars: [], tolerance: 0 },
    };
    expect(gradeSlide(input, nine, { kind: "expression", text: "18/2" })).toBe(
      true,
    );
    expect(gradeSlide(input, nine, { kind: "expression", text: "3^2" })).toBe(
      true,
    );
    expect(gradeSlide(input, nine, { kind: "expression", text: "8" })).toBe(
      false,
    );
  });
});

describe("gradeSlide / numeric answers still work literally", () => {
  it("keeps grading a plain numeric widget against a literal", () => {
    expect(
      gradeSlide({ kind: "numeric" }, { kind: "numeric", value: 6, tolerance: 0 }, {
        kind: "numeric",
        value: 6,
      }),
    ).toBe(true);
  });

  it("lets a typed expression satisfy a literal numeric answer", () => {
    expect(
      gradeSlide({ kind: "mathInput" }, { kind: "numeric", value: 6, tolerance: 0 }, {
        kind: "expression",
        text: "12/2",
      }),
    ).toBe(true);
  });
});

describe("gradeSlide / mismatched kinds", () => {
  it("rejects a response aimed at a different widget", () => {
    expect(
      gradeSlide(halfShape, halfAnswer, { kind: "choice", selected: ["top"] }),
    ).toBe(false);
  });

  it("rejects an answer key that does not match the widget", () => {
    expect(
      gradeSlide(halfShape, choiceAnswer, partition(["top"])),
    ).toBe(false);
  });
});
