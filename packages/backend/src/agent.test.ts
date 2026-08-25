import { MockLanguageModelV4 } from "ai/test";
import { afterEach, describe, expect, it, vi } from "vitest";

import {
  answerMessage,
  badSlides,
  buildLesson,
  FALLBACK,
  lessonModel,
  readAsk,
  tutorStep,
  tutorTools,
} from "./agent";
import type { GenLesson, GenSlide } from "@teachmework/core/lessons/gen-schema";

const usage = {
  inputTokens: { total: 10, noCache: 10, cacheRead: undefined, cacheWrite: undefined },
  outputTokens: { total: 20, text: 20, reasoning: undefined },
};

const say = (parts: unknown[], finish: "stop" | "tool-calls" = "stop") => ({
  content: parts as never,
  finishReason: { unified: finish, raw: undefined } as never,
  usage: usage as never,
  warnings: [],
});

const text = (t: string, finish: "stop" | "tool-calls" = "stop") =>
  say([{ type: "text", text: t }], finish);

const goodSlide: GenSlide = {
  body: {
    kind: "interactive",
    prompt: "What is $2^3$?",
    widget: {
      kind: "choice",
      multi: false,
      options: [
        { id: "a", label: "6" },
        { id: "b", label: "8" },
      ],
    },
  },
  grader: { answer: { kind: "choice", correct: ["b"] }, xp: 5 },
};

// same shape, but the answer names an option that isn't there
const brokenSlide: GenSlide = {
  ...goodSlide,
  grader: { answer: { kind: "choice", correct: ["nope"] }, xp: 5 },
};

const lesson = (slide: GenSlide): GenLesson => ({
  title: "Powers",
  slides: [
    { body: { kind: "prose", text: "A power is repeated multiplication." } },
    slide,
    slide,
    slide,
  ],
});

describe("badSlides", () => {
  it("says nothing about good slides", () => {
    expect(badSlides([goodSlide])).toEqual([]);
  });

  it("points at the slide by position", () => {
    expect(badSlides([goodSlide, brokenSlide])[0]).toMatch(/^slide 2:/);
  });
});

describe("buildLesson", () => {
  it("returns a lesson the model got right first time", async () => {
    const model = new MockLanguageModelV4({
      doGenerate: async () => text(JSON.stringify(lesson(goodSlide))),
    });

    const out = await buildLesson({ model, request: "teach me powers" });

    expect(out.lesson?.title).toBe("Powers");
    expect(out.attempts).toBe(1);
    expect(out.errors).toEqual([]);
  });

  it("hands the problems back and accepts the fixed second attempt", async () => {
    const replies = [lesson(brokenSlide), lesson(goodSlide)];
    const seen: string[] = [];
    const model = new MockLanguageModelV4({
      doGenerate: async ({ prompt }) => {
        seen.push(JSON.stringify(prompt));
        return text(JSON.stringify(replies.shift()));
      },
    });

    const out = await buildLesson({ model, request: "teach me powers" });

    expect(out.lesson).not.toBeNull();
    expect(out.attempts).toBe(2);
    expect(out.errors.join(" ")).toMatch(/don't exist/);
    // the retry has to actually carry the complaint, or it's just a reroll
    expect(seen[1]).toMatch(/That didn't work/);
  });

  it("gives up after two bad attempts", async () => {
    const model = new MockLanguageModelV4({
      doGenerate: async () => text(JSON.stringify(lesson(brokenSlide))),
    });

    const out = await buildLesson({ model, request: "teach me powers" });

    expect(out.lesson).toBeNull();
    expect(out.attempts).toBe(2);
    expect(out.errors.length).toBeGreaterThan(0);
  });
});

describe("tutorStep", () => {
  const handlers = () => ({
    rework: vi.fn(async () => "swapped it"),
    addSlides: vi.fn(async () => "added them"),
  });

  it("parks when the agent asks the learner something", async () => {
    const ask = {
      prompt: "What is $2 \\times 2$?",
      widget: {
        kind: "choice",
        multi: false,
        options: [
          { id: "a", label: "4" },
          { id: "b", label: "6" },
        ],
      },
      grader: { answer: { kind: "choice", correct: ["a"] }, xp: 2 },
    };
    const model = new MockLanguageModelV4({
      doGenerate: async () =>
        say(
          [{ type: "tool-call", toolCallId: "c1", toolName: "askLearner", input: JSON.stringify(ask) }],
          "tool-calls",
        ),
    });

    const out = await tutorStep({ model, messages: [{ role: "user", content: "i'm stuck" }], tools: tutorTools(handlers()) });

    expect(out.ask?.toolCallId).toBe("c1");
    expect(out.ask?.prompt).toBe("What is $2 \\times 2$?");
  });

  it("reworks the slide when the agent decides the wording is the problem", async () => {
    const h = handlers();
    const model = new MockLanguageModelV4({
      doGenerate: async ({ prompt }) =>
        JSON.stringify(prompt).includes("swapped it")
          ? text("Try that version.")
          : say(
              [{ type: "tool-call", toolCallId: "c2", toolName: "reworkSlide", input: JSON.stringify(goodSlide) }],
              "tool-calls",
            ),
    });

    const out = await tutorStep({ model, messages: [{ role: "user", content: "confusing" }], tools: tutorTools(h) });

    expect(h.rework).toHaveBeenCalledOnce();
    expect(out.ask).toBeUndefined();
    expect(out.text).toBe("Try that version.");
  });

  it("refuses a reworked slide that fails validation, without writing it", async () => {
    const h = handlers();
    const model = new MockLanguageModelV4({
      doGenerate: async ({ prompt }) =>
        JSON.stringify(prompt).includes("Rejected")
          ? text("Let me think again.")
          : say(
              [{ type: "tool-call", toolCallId: "c3", toolName: "reworkSlide", input: JSON.stringify(brokenSlide) }],
              "tool-calls",
            ),
    });

    await tutorStep({ model, messages: [{ role: "user", content: "confusing" }], tools: tutorTools(h) });

    expect(h.rework).not.toHaveBeenCalled();
  });
});

describe("readAsk", () => {
  const widget = {
    kind: "choice",
    multi: false,
    options: [
      { id: "a", label: "4" },
      { id: "b", label: "6" },
    ],
  };
  const grader = { answer: { kind: "choice", correct: ["a"] }, xp: 2 };

  it("reads a well-formed call", () => {
    const out = readAsk({ toolCallId: "c1", input: { prompt: "2x2?", widget, grader } });
    expect(out?.widget).toEqual(widget);
  });

  // the bug: some providers hand nested arguments back as json strings, and
  // the string went all the way to the db and killed the turn
  it("unwraps nested arguments that arrived as json strings", () => {
    const out = readAsk({
      toolCallId: "c1",
      input: { prompt: "2x2?", widget: JSON.stringify(widget), grader: JSON.stringify(grader) },
    });
    expect(out?.widget).toEqual(widget);
    expect(out?.grader).toEqual(grader);
  });

  it("takes a question with no answer key rather than dropping it", () => {
    const out = readAsk({ toolCallId: "c1", input: { prompt: "2x2?", widget } });
    expect(out?.prompt).toBe("2x2?");
    expect(out?.grader).toBeUndefined();
  });

  it("gives back null for a widget it can't read", () => {
    expect(readAsk({ toolCallId: "c1", input: { prompt: "2x2?", widget: "a choice" } })).toBeNull();
    expect(readAsk({ toolCallId: "c1", input: "nonsense" })).toBeNull();
    expect(readAsk(undefined)).toBeNull();
  });
});

describe("tutorStep with an unreadable question", () => {
  const junk = say(
    [
      {
        type: "tool-call",
        toolCallId: "c9",
        toolName: "askLearner",
        input: JSON.stringify({ prompt: "eh?", widget: { kind: "nope" } }),
      },
    ],
    "tool-calls",
  );

  it("still answers instead of taking the whole turn down", async () => {
    const model = new MockLanguageModelV4({ doGenerate: async () => junk });
    const out = await tutorStep({
      model,
      messages: [{ role: "user", content: "stuck" }],
      tools: tutorTools({ rework: vi.fn(), addSlides: vi.fn() }),
    });

    expect(out.ask).toBeUndefined();
    expect(out.text).toBe(FALLBACK);
  });

  it("keeps the dropped call out of the history it hands on", async () => {
    const model = new MockLanguageModelV4({ doGenerate: async () => junk });
    const out = await tutorStep({
      model,
      messages: [{ role: "user", content: "stuck" }],
      tools: tutorTools({ rework: vi.fn(), addSlides: vi.fn() }),
    });

    const parked = JSON.stringify(out.messages).includes("askLearner");
    expect(parked).toBe(false);
    expect(out.messages.at(-1)).toEqual({ role: "assistant", content: FALLBACK });
  });
});

describe("answerMessage", () => {
  it("closes the parked call so the next step can run", () => {
    const msg = answerMessage("c1", { correct: true, said: "4" });
    expect(msg.role).toBe("tool");
    const part = (msg.content as { toolCallId: string; output: unknown }[])[0];
    expect(part.toolCallId).toBe("c1");
    expect(part.output).toEqual({ type: "json", value: { correct: true, said: "4" } });
  });
});

describe("lessonModel", () => {
  const env = { ...process.env };
  afterEach(() => {
    process.env = { ...env };
  });

  it("sends anything unprefixed to openrouter, no base url needed", () => {
    process.env.LESSON_MODEL = "nvidia/nemotron-3-ultra-550b-a55b:free";
    delete process.env.LESSON_BASE_URL;
    process.env.OPENROUTER_API_KEY = "stub";
    const model = lessonModel();
    expect(typeof model).toBe("object");
    expect((model as { modelId: string }).modelId).toBe(
      "nvidia/nemotron-3-ultra-550b-a55b:free",
    );
  });

  it("lets a base url override openrouter", () => {
    process.env.LESSON_MODEL = "deepseek-ai/deepseek-v4-flash";
    process.env.LESSON_BASE_URL = "https://integrate.api.nvidia.com/v1";
    process.env.OPENROUTER_API_KEY = "stub";
    expect((lessonModel() as { modelId: string }).modelId).toBe(
      "deepseek-ai/deepseek-v4-flash",
    );
  });

  it("routes a gemini id to google", () => {
    process.env.GEMINI_API_KEY = "stub";
    const model = lessonModel("gemini-3.5-flash-lite");
    expect((model as { modelId: string }).modelId).toBe("gemini-3.5-flash-lite");
  });

  it("routes a fireworks id to fireworks", () => {
    process.env.FIREWORKS_API_KEY = "stub";
    const id = "accounts/fireworks/models/deepseek-v4-flash";
    expect((lessonModel(id) as { modelId: string }).modelId).toBe(id);
  });

  // each provider has its own key, so the message has to name the right one
  it("names the missing openrouter key", () => {
    process.env.LESSON_MODEL = "nvidia/nemotron-3-ultra-550b-a55b:free";
    delete process.env.OPENROUTER_API_KEY;
    expect(() => lessonModel()).toThrow(/OPENROUTER_API_KEY/);
  });

  it("names the missing gemini key", () => {
    delete process.env.GEMINI_API_KEY;
    expect(() => lessonModel("gemini-3.5-flash-lite")).toThrow(/GEMINI_API_KEY/);
  });

  it("names the missing fireworks key", () => {
    delete process.env.FIREWORKS_API_KEY;
    expect(() =>
      lessonModel("accounts/fireworks/models/minimax-m2p7"),
    ).toThrow(/FIREWORKS_API_KEY/);
  });

  it("complains when no model is configured at all", () => {
    delete process.env.LESSON_MODEL;
    expect(() => lessonModel()).toThrow(/LESSON_MODEL/);
  });
});
