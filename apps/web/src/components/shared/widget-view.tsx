"use client";

import type { SlideResponse, WidgetConfig } from "@teachmework/core/lessons/schema";

import { WidgetBlanks } from "./widgets/widget-blanks";
import { WidgetChoice } from "./widgets/widget-choice";
import { WidgetDragToSlot } from "./widgets/widget-drag-to-slot";
import { WidgetHotspot } from "./widgets/widget-hotspot";
import { WidgetMatch } from "./widgets/widget-match";
import { WidgetMathInput } from "./widgets/widget-math-input";
import { WidgetNumberLine } from "./widgets/widget-number-line";
import { WidgetNumeric } from "./widgets/widget-numeric";
import { WidgetOrder } from "./widgets/widget-order";
import { WidgetPartition } from "./widgets/widget-partition";

/**
 * The one place a widget kind turns into a component. The lesson player and the
 * companion both render questions, and the companion asks with the same widgets
 * a slide does - so this can't live inside slide-view.
 */
export function WidgetView({
  widget,
  res,
  locked,
  onChange,
}: {
  widget: WidgetConfig;
  res: SlideResponse;
  locked: boolean;
  onChange: (next: SlideResponse) => void;
}) {
  switch (widget.kind) {
    case "partition":
      return res.kind !== "partition" ? null : (
        <WidgetPartition
          cells={widget.cells}
          selected={res.selected}
          locked={locked}
          onChange={(selected) => onChange({ kind: "partition", selected })}
        />
      );
    case "choice":
      return res.kind !== "choice" ? null : (
        <WidgetChoice
          options={widget.options}
          multi={widget.multi}
          selected={res.selected}
          locked={locked}
          onChange={(selected) => onChange({ kind: "choice", selected })}
        />
      );
    case "numeric":
      return res.kind !== "numeric" ? null : (
        <WidgetNumeric
          unit={widget.unit}
          placeholder={widget.placeholder}
          value={res.value}
          locked={locked}
          onChange={(value) => onChange({ kind: "numeric", value })}
        />
      );
    case "order":
      return res.kind !== "order" ? null : (
        <WidgetOrder
          items={widget.items}
          sequence={res.sequence}
          locked={locked}
          onChange={(sequence) => onChange({ kind: "order", sequence })}
        />
      );
    case "match":
      return res.kind !== "match" ? null : (
        <WidgetMatch
          lefts={widget.lefts}
          rights={widget.rights}
          pairs={res.pairs}
          locked={locked}
          onChange={(pairs) => onChange({ kind: "match", pairs })}
        />
      );
    case "mathInput":
      return res.kind !== "expression" ? null : (
        <WidgetMathInput
          placeholder={widget.placeholder}
          keys={widget.keys}
          text={res.text}
          locked={locked}
          onChange={(text) => onChange({ kind: "expression", text })}
        />
      );
    case "numberLine":
      return res.kind !== "numeric" ? null : (
        <WidgetNumberLine
          min={widget.min}
          max={widget.max}
          step={widget.step}
          ticks={widget.ticks}
          value={res.value}
          locked={locked}
          onChange={(value) => onChange({ kind: "numeric", value })}
        />
      );
    case "hotspot":
      return res.kind !== "choice" ? null : (
        <WidgetHotspot
          viewBox={widget.viewBox}
          multi={widget.multi}
          regions={widget.regions}
          selected={res.selected}
          locked={locked}
          onChange={(selected) => onChange({ kind: "choice", selected })}
        />
      );
    case "blanks":
      return res.kind !== "match" ? null : (
        <WidgetBlanks
          rows={widget.rows}
          bank={widget.bank}
          pairs={res.pairs}
          locked={locked}
          onChange={(pairs) => onChange({ kind: "match", pairs })}
        />
      );
    case "dragToSlot":
      return res.kind !== "match" ? null : (
        <WidgetDragToSlot
          tokens={widget.tokens}
          slots={widget.slots}
          pairs={res.pairs}
          locked={locked}
          onChange={(pairs) => onChange({ kind: "match", pairs })}
        />
      );
  }
}
