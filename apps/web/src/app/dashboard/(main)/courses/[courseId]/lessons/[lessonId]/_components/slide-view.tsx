"use client";

import { FunctionPlot } from "#/components/shared/function-plot";
import { MathText } from "#/components/shared/math-text";
import { WidgetView } from "#/components/shared/widget-view";
import type { SlideBody, SlideResponse } from "@teachmework/core/lessons/schema";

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
        {body.heading && <h1 className="text-3xl font-bold">{body.heading}</h1>}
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

  return (
    <div className="flex flex-col gap-8 ">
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
        <WidgetView
          widget={body.widget}
          res={res}
          locked={locked}
          onChange={onChange}
        />
      </div>
    </div>
  );
}
