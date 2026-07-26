"use client";

import { FunctionPlot } from "#/components/shared/function-plot";
import { MathText } from "#/components/shared/math-text";
import type { SlideBody, SlideResponse } from "#/lib/lessons/schema";

import { WidgetBlanks } from "./widget-blanks";
import { WidgetChoice } from "./widget-choice";
import { WidgetDragToSlot } from "./widget-drag-to-slot";
import { WidgetHotspot } from "./widget-hotspot";
import { WidgetMatch } from "./widget-match";
import { WidgetMathInput } from "./widget-math-input";
import { WidgetNumberLine } from "./widget-number-line";
import { WidgetNumeric } from "./widget-numeric";
import { WidgetOrder } from "./widget-order";
import { WidgetPartition } from "./widget-partition";

export function SlideView({
  body,
  res,
  locked,
  onChange,
}: {
  body: SlideBody;
  res: SlideResponse;
  locked: boolean;
  onChange: (next: SlideResponse) => void;
}) {
  if (body.kind === "prose") {
    return (
      <div className="flex flex-col gap-5">
        {body.heading && (
          <h1 className="text-3xl font-bold">{body.heading}</h1>
        )}
        <MathText className="text-lg leading-relaxed text-[#f5f4ef]/80">
          {body.text}
        </MathText>
        {body.figure?.kind === "plot" && (
          <div className="flex justify-center pt-2">
            <FunctionPlot plot={body.figure} />
          </div>
        )}
      </div>
    );
  }

  if (body.kind === "video") {
    return (
      <div className="flex flex-col gap-5">
        {body.heading && <h1 className="text-3xl font-bold">{body.heading}</h1>}
        <div className="aspect-video w-full overflow-hidden rounded-3xl bg-black">
          <iframe
            src={body.url}
            title={body.heading ?? "Lesson video"}
            allowFullScreen
            className="size-full"
          />
        </div>
        {body.caption && (
          <p className="text-sm text-[#f5f4ef]/50">{body.caption}</p>
        )}
      </div>
    );
  }

  const { widget } = body;

  return (
    <div className="flex flex-col gap-8">
      {body.heading && <h1 className="text-3xl font-bold">{body.heading}</h1>}
      <MathText className="text-lg leading-relaxed text-[#f5f4ef]/90">
        {body.prompt}
      </MathText>

      {body.figure?.kind === "plot" && (
        <div className="flex justify-center">
          <FunctionPlot plot={body.figure} />
        </div>
      )}

      <div className="flex justify-center pt-2">
        {widget.kind === "partition" && res.kind === "partition" && (
          <WidgetPartition
            cells={widget.cells}
            selected={res.selected}
            locked={locked}
            onChange={(selected) => onChange({ kind: "partition", selected })}
          />
        )}
        {widget.kind === "choice" && res.kind === "choice" && (
          <WidgetChoice
            options={widget.options}
            multi={widget.multi}
            selected={res.selected}
            locked={locked}
            onChange={(selected) => onChange({ kind: "choice", selected })}
          />
        )}
        {widget.kind === "numeric" && res.kind === "numeric" && (
          <WidgetNumeric
            unit={widget.unit}
            placeholder={widget.placeholder}
            value={res.value}
            locked={locked}
            onChange={(value) => onChange({ kind: "numeric", value })}
          />
        )}
        {widget.kind === "order" && res.kind === "order" && (
          <WidgetOrder
            items={widget.items}
            sequence={res.sequence}
            locked={locked}
            onChange={(sequence) => onChange({ kind: "order", sequence })}
          />
        )}
        {widget.kind === "match" && res.kind === "match" && (
          <WidgetMatch
            lefts={widget.lefts}
            rights={widget.rights}
            pairs={res.pairs}
            locked={locked}
            onChange={(pairs) => onChange({ kind: "match", pairs })}
          />
        )}
        {widget.kind === "mathInput" && res.kind === "expression" && (
          <WidgetMathInput
            placeholder={widget.placeholder}
            keys={widget.keys}
            text={res.text}
            locked={locked}
            onChange={(text) => onChange({ kind: "expression", text })}
          />
        )}
        {widget.kind === "numberLine" && res.kind === "numeric" && (
          <WidgetNumberLine
            min={widget.min}
            max={widget.max}
            step={widget.step}
            ticks={widget.ticks}
            value={res.value}
            locked={locked}
            onChange={(value) => onChange({ kind: "numeric", value })}
          />
        )}
        {widget.kind === "hotspot" && res.kind === "choice" && (
          <WidgetHotspot
            viewBox={widget.viewBox}
            multi={widget.multi}
            regions={widget.regions}
            selected={res.selected}
            locked={locked}
            onChange={(selected) => onChange({ kind: "choice", selected })}
          />
        )}
        {widget.kind === "blanks" && res.kind === "match" && (
          <WidgetBlanks
            rows={widget.rows}
            bank={widget.bank}
            pairs={res.pairs}
            locked={locked}
            onChange={(pairs) => onChange({ kind: "match", pairs })}
          />
        )}
        {widget.kind === "dragToSlot" && res.kind === "match" && (
          <WidgetDragToSlot
            tokens={widget.tokens}
            slots={widget.slots}
            pairs={res.pairs}
            locked={locked}
            onChange={(pairs) => onChange({ kind: "match", pairs })}
          />
        )}
      </div>
    </div>
  );
}
