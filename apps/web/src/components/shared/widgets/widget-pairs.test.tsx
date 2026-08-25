import "@testing-library/jest-dom/vitest";

import { fireEvent, render } from "@testing-library/react";
import { useState } from "react";
import { describe, expect, it } from "vitest";

import { WidgetView } from "#/components/shared/widget-view";
import { gradeSlide } from "@teachmework/core/lessons/grade";
import {
  emptyResponse,
  type Answer,
  type SlideResponse,
  type WidgetConfig,
} from "@teachmework/core/lessons/schema";

/**
 * The gap between what a widget reports and what the grader expects is
 * invisible to checkSlide - it grades the answer against itself and never
 * touches the widget. So drive the real component and grade what falls out.
 */
function Harness({
  widget,
  onRes,
}: {
  widget: WidgetConfig;
  onRes: (r: SlideResponse) => void;
}) {
  const [res, setRes] = useState<SlideResponse>(emptyResponse(widget));
  return (
    <WidgetView
      widget={widget}
      res={res}
      locked={false}
      onChange={(next) => {
        setRes(next);
        onRes(next);
      }}
    />
  );
}

// the visible draggable, not the hidden copies a gap holds to size itself
const tile = (root: HTMLElement, label: string) => {
  const hit = [...root.querySelectorAll('[role="button"]')].find(
    (el) => el.textContent?.trim() === label && !el.closest("[aria-hidden]"),
  );
  if (!hit) throw new Error(`no tile labelled ${label}`);
  return hit;
};

const slot = (root: HTMLElement, id: string) => {
  const hit = root.querySelector(`[data-slot="${id}"]`);
  if (!hit) throw new Error(`no slot ${id}`);
  return hit;
};

const blanks: WidgetConfig = {
  kind: "blanks",
  rows: [
    [
      { kind: "text", text: "2x +" },
      { kind: "blank", id: "gap1" },
      { kind: "text", text: "= 14" },
    ],
  ],
  bank: [
    { id: "t1", label: "x plus four" },
    { id: "t2", label: "just x" },
  ],
};

const dragToSlot: WidgetConfig = {
  kind: "dragToSlot",
  slots: [{ id: "s1", label: "numerator" }],
  tokens: [
    { id: "k1", label: "three" },
    { id: "k2", label: "eight" },
  ],
};

const blanksAnswer: Answer = {
  kind: "match",
  pairs: [{ left: "gap1", right: "t1" }],
};

describe("what the pair widgets report", () => {
  it("blanks: the right tile in the right gap grades correct", () => {
    let last: SlideResponse | null = null;
    const { container } = render(
      <Harness widget={blanks} onRes={(r) => (last = r)} />,
    );

    // arm the tile, then the gap - the two events a drop also ends in
    fireEvent.click(tile(container, "x plus four"));
    fireEvent.click(slot(container, "gap1"));

    expect(last).not.toBeNull();
    expect(gradeSlide(blanks, blanksAnswer, last!)).toBe(true);
  });

  it("blanks: the wrong tile still grades wrong", () => {
    let last: SlideResponse | null = null;
    const { container } = render(
      <Harness widget={blanks} onRes={(r) => (last = r)} />,
    );

    fireEvent.click(tile(container, "just x"));
    fireEvent.click(slot(container, "gap1"));

    expect(gradeSlide(blanks, blanksAnswer, last!)).toBe(false);
  });

  it("dragToSlot: the right token in the right slot grades correct", () => {
    let last: SlideResponse | null = null;
    const { container } = render(
      <Harness widget={dragToSlot} onRes={(r) => (last = r)} />,
    );

    fireEvent.click(tile(container, "three"));
    fireEvent.click(slot(container, "s1"));

    const answer: Answer = {
      kind: "match",
      pairs: [{ left: "s1", right: "k1" }],
    };
    expect(last).not.toBeNull();
    expect(gradeSlide(dragToSlot, answer, last!)).toBe(true);
  });

  it("dragToSlot: taking it back out empties the answer", () => {
    let last: SlideResponse | null = null;
    const { container } = render(
      <Harness widget={dragToSlot} onRes={(r) => (last = r)} />,
    );

    fireEvent.click(tile(container, "three"));
    fireEvent.click(slot(container, "s1"));
    fireEvent.click(tile(container, "three"));

    expect(last).toEqual({ kind: "match", pairs: [] });
  });
});
