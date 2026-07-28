import { describe, expect, it } from "vitest";

import { isOurs, saidPlainly } from "./failure";

describe("saidPlainly", () => {
  it("names the busy case so waiting feels worth it", () => {
    expect(saidPlainly(new Error("AI_APICallError: 429 rate-limited upstream"))).toMatch(
      /busy/,
    );
  });

  it("turns a schema failure into something actionable", () => {
    const err = new Error("AI_NoObjectGeneratedError: response did not match schema");
    expect(saidPlainly(err)).toMatch(/different way/);
  });

  it("doesn't blame the learner for our key being wrong", () => {
    expect(saidPlainly(new Error("401 Unauthorized: invalid api key"))).toMatch(
      /on us/,
    );
  });

  it("falls back to plain words for anything unrecognised", () => {
    expect(saidPlainly(new Error("kaboom"))).toBe(
      "couldn't build that one - try asking a different way",
    );
  });

  // the whole point: none of this reaches a learner
  it("never leaks the raw error", () => {
    const ugly = new Error(
      'AI_TypeValidationError: Value: {"slides":[{"type":"prose"}]} at handler (../src/server/convex/lessonGen.ts:101:4)',
    );
    const said = saidPlainly(ugly);
    expect(said).not.toMatch(/[{}]|\bjson\b|convex|\.ts:|Error/i);
  });

  it("copes with something thrown that isn't an error", () => {
    expect(() => saidPlainly({ weird: true })).not.toThrow();
    expect(saidPlainly(null)).toBeTruthy();
  });
});

describe("isOurs", () => {
  it("lets our own wording through untouched", () => {
    expect(isOurs("say what you'd like to learn")).toBe(true);
    expect(isOurs("that's your lot for today - come back tomorrow")).toBe(true);
  });

  it("does not trust a message from anywhere else", () => {
    expect(isOurs("AI_NoObjectGeneratedError: nope")).toBe(false);
  });
});
