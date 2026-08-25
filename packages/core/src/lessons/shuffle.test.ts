import { describe, expect, it } from "vitest";

import { shuffled } from "./shuffle";

const ids = ["a", "b", "c", "d", "e"];

describe("shuffled", () => {
  it("keeps every item", () => {
    expect([...shuffled(ids, "q1")].sort()).toEqual([...ids].sort());
  });

  it("gives the same order for the same seed", () => {
    expect(shuffled(ids, "q1")).toEqual(shuffled(ids, "q1"));
  });

  it("gives a different order for a different seed", () => {
    expect(shuffled(ids, "q1")).not.toEqual(shuffled(ids, "q2"));
  });

  it("actually moves things", () => {
    expect(shuffled(ids, "q1")).not.toEqual(ids);
  });

  it("leaves the input alone", () => {
    const src = [...ids];
    shuffled(src, "q1");
    expect(src).toEqual(ids);
  });

  it("copes with nothing and with one", () => {
    expect(shuffled([], "q1")).toEqual([]);
    expect(shuffled(["a"], "q1")).toEqual(["a"]);
  });
});
