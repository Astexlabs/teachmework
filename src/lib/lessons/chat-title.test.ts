import { describe, expect, it } from "vitest";

import { chatTitle } from "./chat-title";

describe("chatTitle", () => {
  it("keeps a short line as it is", () => {
    expect(chatTitle("Teach me long division")).toBe("Teach me long division");
  });

  it("collapses the whitespace a paste brings with it", () => {
    expect(chatTitle("  why   is\n\n2^3\tequal to 8 ")).toBe(
      "why is 2^3 equal to 8",
    );
  });

  it("cuts a long one on a word, not mid-word", () => {
    const said =
      "Explain how to solve quadratic equations by completing the square please";
    const title = chatTitle(said);
    expect(title.endsWith("…")).toBe(true);
    expect(title.length).toBeLessThanOrEqual(49);
    // whatever it kept is a run of whole words from the start
    expect(said.startsWith(title.slice(0, -1))).toBe(true);
    expect(title).not.toMatch(/\s…$/);
  });

  it("does not leave punctuation stranded before the ellipsis", () => {
    expect(chatTitle(`${"a".repeat(40)} word, and then some more`)).not.toMatch(
      /[,.;:!?-]…$/,
    );
  });

  it("falls back rather than naming a chat nothing", () => {
    expect(chatTitle("   ")).toBe("New chat");
    expect(chatTitle("")).toBe("New chat");
  });

  it("still cuts when there is no space to cut on", () => {
    const title = chatTitle("x".repeat(120));
    expect(title.length).toBeLessThanOrEqual(49);
    expect(title.endsWith("…")).toBe(true);
  });
});
