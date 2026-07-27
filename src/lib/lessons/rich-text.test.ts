import { describe, expect, it } from "vitest";

import {
  looksLikeEquation,
  previewText,
  splitBlocks,
  stripMarkdown,
  stripStrayJson,
} from "./rich-text";

describe("stripMarkdown", () => {
  it("unwraps bold", () => {
    expect(stripMarkdown("Many quadratics can be **factored** into two")).toBe(
      "Many quadratics can be factored into two",
    );
  });

  it("unwraps the rest of the emphasis markers", () => {
    expect(stripMarkdown("__really__ and *this* and _that_ and `code`")).toBe(
      "really and this and that and code",
    );
  });

  it("drops heading hashes", () => {
    expect(stripMarkdown("## Step one")).toBe("Step one");
  });

  it("leaves multiplication stars alone", () => {
    expect(stripMarkdown("Work out 2 * 3 * 4 first.")).toBe(
      "Work out 2 * 3 * 4 first.",
    );
  });

  it("leaves snake case alone", () => {
    expect(stripMarkdown("the cost_per_item column")).toBe(
      "the cost_per_item column",
    );
  });

  it("leaves plain prose untouched", () => {
    const said = "Subtract 5 from both sides. What are you left with?";
    expect(stripMarkdown(said)).toBe(said);
  });
});

describe("looksLikeEquation", () => {
  it.each(["f(x) = 2x", "\\frac{1}{x-3}", "2^3", "\\sqrt{9}", "x_1", "y \\le 4"])(
    "lifts %s",
    (tex) => expect(looksLikeEquation(tex)).toBe(true),
  );

  it.each(["x", "3", "f(x)", "x-3", "2 + 2", "\\pi"])(
    "leaves %s in the sentence",
    (tex) => expect(looksLikeEquation(tex)).toBe(false),
  );
});

describe("splitBlocks", () => {
  it("leaves a plain sentence alone", () => {
    expect(splitBlocks("what is two cubed?")).toEqual([
      { kind: "text", text: "what is two cubed?" },
    ]);
  });

  it("takes $$ display maths", () => {
    expect(
      splitBlocks("Take this:\n$$f(x) = \\frac{1}{x-3}$$\nWhat can x not be?"),
    ).toEqual([
      { kind: "text", text: "Take this:" },
      { kind: "math", tex: "f(x) = \\frac{1}{x-3}" },
      { kind: "text", text: "What can x not be?" },
    ]);
  });

  it("takes \\[ \\] display maths", () => {
    expect(splitBlocks("Take this:\n\\[ f(x) = 2x \\]\nNow what?")).toEqual([
      { kind: "text", text: "Take this:" },
      { kind: "math", tex: "f(x) = 2x" },
      { kind: "text", text: "Now what?" },
    ]);
  });

  it("lifts an equation out of the middle of a sentence", () => {
    expect(
      splitBlocks("If I give you $f(x) = \\frac{1}{x-3}$, what can't x be?"),
    ).toEqual([
      { kind: "text", text: "If I give you" },
      { kind: "math", tex: "f(x) = \\frac{1}{x-3}" },
      { kind: "text", text: "what can't x be?" },
    ]);
  });

  it("lifts \\( \\) inline maths when it's an equation", () => {
    expect(splitBlocks("So \\( 2^3 = 8 \\) then?")).toEqual([
      { kind: "text", text: "So" },
      { kind: "math", tex: "2^3 = 8" },
      { kind: "text", text: "then?" },
    ]);
  });

  it("keeps a bare symbol in the sentence", () => {
    expect(splitBlocks("what can $x$ not be?")).toEqual([
      { kind: "text", text: "what can $x$ not be?" },
    ]);
  });

  it("lifts several equations from one sentence", () => {
    const out = splitBlocks("Compare $2^3$ with $3^2$ now");
    expect(out.filter((b) => b.kind === "math")).toHaveLength(2);
  });

  it("promotes a line that is only maths, symbol or not", () => {
    expect(splitBlocks("$x$")).toEqual([{ kind: "math", tex: "x" }]);
    expect(splitBlocks("\\(y\\)")).toEqual([{ kind: "math", tex: "y" }]);
  });

  it("keeps an unclosed delimiter as text rather than eating the message", () => {
    expect(splitBlocks("careful $$2^3")).toEqual([
      { kind: "text", text: "careful $$2^3" },
    ]);
  });

  it("makes a blank line a new bubble", () => {
    expect(splitBlocks("Nice, that's it.\n\nWant a harder one?")).toEqual([
      { kind: "text", text: "Nice, that's it." },
      { kind: "text", text: "Want a harder one?" },
    ]);
  });

  it("leaves a single newline inside one bubble", () => {
    expect(splitBlocks("line one\nline two")).toHaveLength(1);
  });
});

describe("stranded punctuation", () => {
  it("drops a question mark orphaned by a lifted equation", () => {
    expect(
      splitBlocks(
        "what happens if you substitute $x = 3$ into $\\frac{x^2-9}{x-3}$? What do you get?",
      ),
    ).toEqual([
      { kind: "text", text: "what happens if you substitute" },
      { kind: "math", tex: "x = 3" },
      { kind: "text", text: "into" },
      { kind: "math", tex: "\\frac{x^2-9}{x-3}" },
      { kind: "text", text: "What do you get?" },
    ]);
  });

  it("keeps the punctuation when it's all that follows", () => {
    expect(splitBlocks("what happens if you substitute $x = 3$?")).toEqual([
      { kind: "text", text: "what happens if you substitute?" },
      { kind: "math", tex: "x = 3" },
    ]);
  });

  it("still drops a stranded comma", () => {
    expect(splitBlocks("given $y = 2x$, what is y?")).toEqual([
      { kind: "text", text: "given" },
      { kind: "math", tex: "y = 2x" },
      { kind: "text", text: "what is y?" },
    ]);
  });

  it("never opens a bubble on punctuation", () => {
    for (const b of splitBlocks("try $x = 1$. then $y = 2$! now what?")) {
      if (b.kind === "text") expect(b.text).not.toMatch(/^[,;:?.!]/);
    }
  });
});

describe("previewText", () => {
  it("drops every display form to inline so it fits one line", () => {
    expect(previewText("Try $$f(x) = 2x$$ now")).toBe("Try $f(x) = 2x$ now");
    expect(previewText("Try \\[ f(x) = 2x \\] now")).toBe("Try $f(x) = 2x$ now");
    expect(previewText("Try \\( x \\) now")).toBe("Try $x$ now");
  });

  it("leaves plain text alone", () => {
    expect(previewText("no maths here")).toBe("no maths here");
  });
});

describe("stripStrayJson", () => {
  it("drops a figure spec the model typed instead of using the field", () => {
    expect(stripStrayJson('{"kind":"slide"}')).toBe("");
  });

  it("drops one buried in a sentence and leaves the sentence", () => {
    expect(stripStrayJson('Look here {"kind":"slide","xMin":2} now')).toBe(
      "Look here now",
    );
  });

  it("leaves latex braces alone", () => {
    const said = "Try $\\frac{1}{x-3}$ instead.";
    expect(stripStrayJson(said)).toBe(said);
  });

  it("never leaves a bubble holding only a spec", () => {
    expect(
      splitBlocks('Here goes.\n\n{"kind":"plot","expr":"2*x"}\n\nWhat do you see?'),
    ).toEqual([
      { kind: "text", text: "Here goes." },
      { kind: "text", text: "What do you see?" },
    ]);
  });
});
