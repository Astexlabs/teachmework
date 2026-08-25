import "@testing-library/jest-dom/vitest";

import { fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";

import { WidgetView } from "#/components/shared/widget-view";
import { emptyResponse, isAnswered, type SlideResponse } from "@teachmework/core/lessons/schema";

const widget = {
  kind: "choice" as const,
  multi: false,
  options: [
    { id: "a", label: "two" },
    { id: "b", label: "three" },
  ],
};

describe("choice through WidgetView", () => {
  it("reports the tapped option", async () => {
    const onChange = vi.fn();
    render(
      <WidgetView
        widget={widget}
        res={{ kind: "choice", selected: [] }}
        locked={false}
        onChange={onChange}
      />,
    );

    fireEvent.click(screen.getByText("two"));
    expect(onChange).toHaveBeenCalledWith({ kind: "choice", selected: ["a"] });
  });

  // mirrors how lesson-player holds answers: a map keyed by slide id, with the
  // empty response made fresh each render when nothing is stored yet
  it("keeps the pick when the parent stores it by slide id", () => {
    const Harness = () => {
      const [responses, setResponses] = useState<Record<string, SlideResponse>>({});
      const res = responses.slide1 ?? emptyResponse(widget);
      return (
        <>
          <WidgetView
            widget={widget}
            res={res}
            locked={false}
            onChange={(next) => setResponses({ ...responses, slide1: next })}
          />
          <span data-testid="answered">{String(isAnswered(res))}</span>
        </>
      );
    };

    render(<Harness />);
    expect(screen.getByTestId("answered").textContent).toBe("false");

    fireEvent.click(screen.getByText("two"));
    expect(screen.getByTestId("answered").textContent).toBe("true");
    expect(screen.getByText("two").closest("button")).toHaveAttribute(
      "aria-pressed",
      "true",
    );
  });
});
