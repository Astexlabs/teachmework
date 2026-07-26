import { describe, expect, it } from "vitest";

import { previewText, splitBlocks, stripStrayJson } from "./rich-text";

describe("splitBlocks", () => {
  it("leaves a plain sentence alone", () => {
    expect(splitBlocks("what is two cubed?")).toEqual([
      { kind: "text", text: "what is two cubed?" },
    ]);
  });

  it("lifts a display equation out of the sentence around it", () => {
    expect(splitBlocks("Take this:\n$$f(x) = \\frac{1}{x-3}$$\nWhat can x not be?")).toEqual([
      { kind: "text", text: "Take this:" },
      { kind: "math", tex: "f(x) = \\frac{1}{x-3}" },
      { kind: "text", text: "What can x not be?" },
    ]);
  });

  it("keeps inline math in the text for MathText to deal with", () => {
    const out = splitBlocks("so $x$ is the input");
    expect(out).toHaveLength(1);
    expect(out[0]).toEqual({ kind: "text", text: "so $x$ is the input" });
  });

  it("handles several equations in one message", () => {
    const out = splitBlocks("$$a$$ then $$b$$");
    expect(out.filter((b) => b.kind === "math")).toHaveLength(2);
  });

  it("handles a message that is only an equation", () => {
    expect(splitBlocks("$$2^3 = 8$$")).toEqual([{ kind: "math", tex: "2^3 = 8" }]);
  });

  it("keeps an unclosed $$ as text rather than eating the message", () => {
    const out = splitBlocks("careful $$2^3");
    expect(out).toEqual([{ kind: "text", text: "careful $$2^3" }]);
  });

  it("drops the blank text either side of an equation", () => {
    for (const b of splitBlocks("  $$x$$  ")) {
      if (b.kind === "text") expect(b.text.length).toBeGreaterThan(0);
    }
  });
});

describe("previewText", () => {
  it("drops display maths to inline so it fits one line", () => {
    expect(previewText("Try $$f(x) = 2x$$ now")).toBe("Try $f(x) = 2x$ now");
  });

  it("leaves inline maths alone", () => {
    expect(previewText("what is $x$?")).toBe("what is $x$?");
  });

  it("leaves plain text alone", () => {
    expect(previewText("no maths here")).toBe("no maths here");
  });
});

describe("bubble splitting", () => {
  it("makes a blank line a new bubble", () => {
    expect(splitBlocks("Nice, that's it.\n\nWant to try a harder one?")).toEqual([
      { kind: "text", text: "Nice, that's it." },
      { kind: "text", text: "Want to try a harder one?" },
    ]);
  });

  it("leaves a single newline inside one bubble", () => {
    const out = splitBlocks("line one\nline two");
    expect(out).toHaveLength(1);
  });

  it("splits paragraphs either side of an equation", () => {
    const out = splitBlocks("Look at this:\n\n$$2^3$$\n\nWhat is it?");
    expect(out.map((b) => b.kind)).toEqual(["text", "math", "text"]);
  });
});

describe("stripStrayJson", () => {
  it("drops a figure spec the model typed instead of using the field", () => {
    expect(stripStrayJson('{"kind":"slide"}')).toBe("");
  });

  it("drops one buried in a sentence and leaves the sentence", () => {
    expect(stripStrayJson('Look here {"kind":"slide","xMin":2} now')).toBe("Look here now");
  });

  it("leaves ordinary prose with braces-free maths alone", () => {
    const said = "So $x$ can be anything but 3.";
    expect(stripStrayJson(said)).toBe(said);
  });

  it("leaves latex braces alone", () => {
    const said = "Try $\\frac{1}{x-3}$ instead.";
    expect(stripStrayJson(said)).toBe(said);
  });

  it("never leaves a bubble holding only a spec", () => {
    const out = splitBlocks('Here goes.\n\n{"kind":"plot","expr":"2*x"}\n\nWhat do you see?');
    expect(out).toEqual([
      { kind: "text", text: "Here goes." },
      { kind: "text", text: "What do you see?" },
    ]);
  });
});

describe("standalone equations", () => {
  it("promotes a line that is only inline maths to its own block", () => {
    expect(splitBlocks("Try this:\n\n$f(x) = 2x$\n\nWhat is f(3)?")).toEqual([
      { kind: "text", text: "Try this:" },
      { kind: "math", tex: "f(x) = 2x" },
      { kind: "text", text: "What is f(3)?" },
    ]);
  });

  it("leaves maths inside a sentence inline", () => {
    const out = splitBlocks("what can $x$ not be?");
    expect(out).toEqual([{ kind: "text", text: "what can $x$ not be?" }]);
  });

  it("still handles a line that is only display maths", () => {
    expect(splitBlocks("$$2^3 = 8$$")).toEqual([{ kind: "math", tex: "2^3 = 8" }]);
  });
});
