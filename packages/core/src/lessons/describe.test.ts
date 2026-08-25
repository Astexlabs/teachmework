import { describe, expect, it } from "vitest";

import { describeResponse } from "./describe";
import type { WidgetConfig } from "./schema";

const choice: WidgetConfig = {
  kind: "choice",
  multi: true,
  options: [
    { id: "a", label: "6" },
    { id: "b", label: "8" },
  ],
};

describe("describeResponse", () => {
  it("uses the labels a learner actually saw, not ids", () => {
    expect(describeResponse(choice, { kind: "choice", selected: ["b"] })).toBe("8");
  });

  it("joins a multi-select", () => {
    expect(describeResponse(choice, { kind: "choice", selected: ["a", "b"] })).toBe("6, 8");
  });

  it("reads a match as pairs", () => {
    const widget: WidgetConfig = {
      kind: "match",
      lefts: [{ id: "l1", label: "2^3" }],
      rights: [{ id: "r1", label: "8" }],
    };
    expect(
      describeResponse(widget, { kind: "match", pairs: [{ left: "l1", right: "r1" }] }),
    ).toBe("2^3 = 8");
  });

  it("reads an order as a sequence", () => {
    const widget: WidgetConfig = {
      kind: "order",
      items: [
        { id: "x", label: "first" },
        { id: "y", label: "second" },
      ],
    };
    expect(describeResponse(widget, { kind: "order", sequence: ["y", "x"] })).toBe(
      "second → first",
    );
  });

  it("falls back to the id when a label is missing", () => {
    expect(describeResponse({ kind: "numeric" }, { kind: "choice", selected: ["zz"] })).toBe("zz");
  });

  it("says nothing rather than NaN on an empty number", () => {
    expect(describeResponse({ kind: "numeric" }, { kind: "numeric", value: Number.NaN })).toBe(
      "nothing",
    );
  });
});
