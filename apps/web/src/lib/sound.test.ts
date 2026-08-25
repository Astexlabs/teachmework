// @vitest-environment jsdom
import { beforeEach, describe, expect, it } from "vitest";

import {
  CUES,
  TIMBRES,
  hz,
  isMuted,
  loadMuted,
  setMuted,
  type Cue,
} from "./sound";

describe("hz", () => {
  it("puts zero at A4", () => {
    expect(hz(0)).toBe(440);
  });

  it("doubles every octave", () => {
    expect(hz(12)).toBeCloseTo(880, 6);
    expect(hz(-12)).toBeCloseTo(220, 6);
  });

  it("gets the fifth right", () => {
    expect(hz(7)).toBeCloseTo(659.25, 1);
  });
});

describe("timbres", () => {
  const every = Object.entries(TIMBRES);

  it("all start from the fundamental", () => {
    for (const [name, t] of every) {
      expect(t.partials[0].ratio, name).toBe(1);
      expect(t.partials[0].gain, name).toBe(1);
    }
  });

  // the whole difference between a struck object and a beep
  it("let the upper partials die first", () => {
    for (const [name, t] of every) {
      const decays = t.partials.map((p) => p.decay);
      expect([...decays].sort((a, b) => b - a), name).toEqual(decays);
    }
  });

  it("keep the overtones under the fundamental", () => {
    for (const [name, t] of every) {
      for (const p of t.partials.slice(1)) {
        expect(p.gain, name).toBeLessThan(1);
      }
    }
  });

  it("climb in frequency", () => {
    for (const [name, t] of every) {
      const ratios = t.partials.map((p) => p.ratio);
      expect([...ratios].sort((a, b) => a - b), name).toEqual(ratios);
    }
  });

  it("stay warm - nothing reaching for the top of hearing", () => {
    for (const [name, t] of every) {
      expect(t.cutoff, name).toBeLessThanOrEqual(8000);
      expect(t.cutoff, name).toBeGreaterThan(400);
    }
  });

  it("all sit in some amount of room", () => {
    for (const [name, t] of every) {
      expect(t.wet, name).toBeGreaterThan(0);
      expect(t.wet, name).toBeLessThan(0.6);
    }
  });

  it("makes glass ring longer than wood", () => {
    expect(TIMBRES.glass.partials[1].decay).toBeGreaterThan(
      TIMBRES.wood.partials[1].decay,
    );
  });

  it("keeps felt darker than glass", () => {
    expect(TIMBRES.felt.cutoff).toBeLessThan(TIMBRES.glass.cutoff);
  });
});

describe("cues", () => {
  const every = Object.entries(CUES) as [Cue, (typeof CUES)[Cue]][];

  it("all have at least one note", () => {
    for (const [name, notes] of every) {
      expect(notes.length, name).toBeGreaterThan(0);
    }
  });

  it("name a timbre that exists", () => {
    for (const [name, notes] of every) {
      for (const note of notes) expect(TIMBRES[note.timbre], name).toBeDefined();
    }
  });

  it("stay quiet enough not to clip when they stack", () => {
    for (const [name, notes] of every) {
      const loudest = Math.max(...notes.map((x) => x.gain));
      expect(loudest, name).toBeLessThanOrEqual(0.2);
    }
  });

  it("never use a zero gain, which would silence the ramp maths", () => {
    for (const [name, notes] of every) {
      for (const note of notes) expect(note.gain, name).toBeGreaterThan(0);
    }
  });

  // brightness is the partials' job - a high fundamental just sounds cheap
  it("keep every fundamental below A5", () => {
    for (const [name, notes] of every) {
      for (const note of notes) expect(note.at, name).toBeLessThanOrEqual(16);
    }
  });

  it("start promptly however long they ring", () => {
    for (const [name, notes] of every) {
      const last = Math.max(...notes.map((x) => x.delay));
      expect(last, name).toBeLessThan(0.4);
    }
  });

  it("rises for correct and falls for wrong", () => {
    const up = CUES.correct.map((x) => x.at);
    expect([...up].sort((a, b) => a - b)).toEqual(up);

    const down = CUES.wrong.map((x) => x.at);
    expect([...down].sort((a, b) => b - a)).toEqual(down);
  });

  // which way round is a taste call, but they have to disagree or going
  // forward and going back sound like the same move
  it("sweeps swipe and back in opposite directions", () => {
    const there = CUES.swipe[0].bend ?? 0;
    const backAgain = CUES.back[0].bend ?? 0;
    expect(there).not.toBe(0);
    expect(Math.sign(there)).toBe(-Math.sign(backAgain));
  });

  // fires on every single interaction, so it has to get out of the way. which
  // of the short ones is shortest is a taste call - being short is not
  it("keeps the every-tap cues short and quiet", () => {
    for (const name of ["tap", "select", "drop"] as const) {
      const notes = CUES[name];
      expect(Math.max(...notes.map((x) => x.delay + x.len)), name).toBeLessThan(0.5);
      expect(Math.max(...notes.map((x) => x.gain)), name).toBeLessThanOrEqual(0.16);
    }
  });

  it("lets the ones that matter ring longest", () => {
    const ring = (c: Cue) => Math.max(...CUES[c].map((x) => x.delay + x.len));
    expect(ring("finish")).toBeGreaterThan(ring("select"));
    expect(ring("companion")).toBeGreaterThan(ring("tap"));
  });
});

describe("mute", () => {
  // this jsdom has no localStorage, so stand one up
  const saved = new Map<string, string>();

  beforeEach(() => {
    saved.clear();
    Object.defineProperty(window, "localStorage", {
      configurable: true,
      value: {
        getItem: (k: string) => saved.get(k) ?? null,
        setItem: (k: string, v: string) => void saved.set(k, v),
      },
    });
    setMuted(false);
  });

  it("remembers being turned off", () => {
    setMuted(true);
    expect(isMuted()).toBe(true);
    expect(saved.get("sound")).toBe("off");
  });

  it("reads the saved preference back", () => {
    saved.set("sound", "off");
    loadMuted();
    expect(isMuted()).toBe(true);
  });

  it("defaults to on when nothing is saved", () => {
    loadMuted();
    expect(isMuted()).toBe(false);
  });

  it("survives storage being unavailable", () => {
    Object.defineProperty(window, "localStorage", {
      configurable: true,
      get() {
        throw new Error("blocked");
      },
    });
    expect(() => setMuted(true)).not.toThrow();
    expect(() => loadMuted()).not.toThrow();
  });
});
