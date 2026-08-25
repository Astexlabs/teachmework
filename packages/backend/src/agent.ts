import { createGoogleGenerativeAI } from "@ai-sdk/google";
import { createOpenAICompatible } from "@ai-sdk/openai-compatible";
import {
  Output,
  generateText,
  stepCountIs,
  tool,
  type LanguageModel,
  type ModelMessage,
  type ToolSet,
} from "ai";
import { z } from "zod";

import { checkSlide } from "@teachmework/core/lessons/check";
import {
  askLearnerSchema,
  genLessonSchema,
  genSlideSchema,
  graderSchema,
  type GenSlide,
} from "@teachmework/core/lessons/gen-schema";
import { LESSON_SYSTEM, TUTOR_SYSTEM } from "@teachmework/core/lessons/prompt";
import type { Grader, SlideBody } from "@teachmework/core/lessons/schema";

const OPENROUTER = "https://openrouter.ai/api/v1";
const FIREWORKS = "https://api.fireworks.ai/inference/v1";

// supportsStructuredOutputs is the whole point: without it the provider drops
// the json schema and sends a bare json_object, and the model answers with
// field names it made up on the spot
const compatible = (baseURL: string, apiKey: string, id: string) =>
  createOpenAICompatible({
    name: "lesson",
    baseURL,
    apiKey,
    supportsStructuredOutputs: true,
  }).chatModel(id);

/** Plain id for logs and generation rows - never the provider object. */
export function modelId(pick?: string): string {
  const id = pick || process.env.LESSON_MODEL;
  if (!id) throw new Error("LESSON_MODEL isn't set - pick a model id");
  return id;
}

/**
 * The id says where it goes, so switching provider is a config change and
 * nothing else: a gemini id to google, an accounts/fireworks/ one to fireworks,
 * anything else to openrouter.
 *
 * Each provider carries its own key, so a rotated or dead one only takes down
 * the models that actually use it.
 */
export function lessonModel(pick?: string): LanguageModel {
  const id = modelId(pick);

  if (id.startsWith("gemini")) {
    return createGoogleGenerativeAI({ apiKey: keyFor("GEMINI_API_KEY", id) })(id);
  }

  // not @ai-sdk/fireworks: it builds its chat model without
  // supportsStructuredOutputs, so the schema never leaves the building
  if (id.startsWith("accounts/fireworks/")) {
    return compatible(FIREWORKS, keyFor("FIREWORKS_API_KEY", id), id);
  }

  return compatible(
    process.env.LESSON_BASE_URL ?? OPENROUTER,
    keyFor("OPENROUTER_API_KEY", id),
    id,
  );
}

function keyFor(name: string, id: string): string {
  const key = process.env[name];
  if (!key) throw new Error(`${name} isn't set - ${id} needs it`);
  return key;
}

const asSlide = (s: GenSlide) => s as { body: SlideBody; grader?: Grader };

/** Slides the model got wrong, described the way we'll feed them back to it. */
export function badSlides(slides: GenSlide[]) {
  return slides.flatMap((s, i) => {
    const problems = checkSlide(asSlide(s));
    return problems.length ? [`slide ${i + 1}: ${problems.join("; ")}`] : [];
  });
}

type LessonRun = {
  model: LanguageModel;
  request: string;
  /** LESSON_SYSTEM unless we're setting a paper rather than teaching */
  system?: string;
  onAttempt?: (raw: string) => void;
};

/**
 * One lesson, retried once with its own mistakes handed back. Two shots is the
 * whole budget - a model that can't fix a listed id mismatch on the second go
 * isn't going to on the third.
 */
export async function buildLesson({
  model,
  request,
  system = LESSON_SYSTEM,
  onAttempt,
}: LessonRun) {
  const messages: ModelMessage[] = [{ role: "user", content: request }];
  const errors: string[] = [];
  let attempts = 0;

  for (let i = 0; i < 2; i++) {
    attempts++;
    const result = await generateText({
      model,
      system,
      messages,
      output: Output.object({ schema: genLessonSchema }),
    });

    const lesson = result.output;
    onAttempt?.(JSON.stringify(lesson));

    const problems = badSlides(lesson.slides);
    if (!problems.length) {
      return { lesson, attempts, errors, usage: result.usage };
    }
    errors.push(...problems);

    messages.push(
      { role: "assistant", content: JSON.stringify(lesson) },
      {
        role: "user",
        content: `That didn't work:\n${problems.join("\n")}\nFix those and send the whole lesson again.`,
      },
    );
  }

  return { lesson: null, attempts, errors, usage: undefined };
}

type TutorHandlers = {
  rework: (slide: GenSlide) => Promise<string>;
  addSlides: (slides: GenSlide[]) => Promise<string>;
};

/**
 * askLearner has no execute on purpose - that ends the run with an unresolved
 * call, which is how we hand the turn to a human and pick it up later.
 */
export function tutorTools({ rework, addSlides }: TutorHandlers) {
  return {
    askLearner: tool({
      description:
        "Put a question to the learner and wait for their answer. Your default move.",
      inputSchema: askLearnerSchema,
    }),
    reworkSlide: tool({
      description:
        "Replace the slide they're stuck on with a clearer version of the same idea.",
      inputSchema: genSlideSchema,
      execute: async (slide) => {
        const problems = checkSlide(asSlide(slide));
        if (problems.length)
          return `Rejected: ${problems.join("; ")}. Try again.`;
        return rework(slide);
      },
    }),
    addSlides: tool({
      description:
        "Put one to three gentler slides in front of the one they're stuck on.",
      inputSchema: z.object({ slides: z.array(genSlideSchema).min(1).max(3) }),
      execute: async ({ slides }) => {
        const problems = badSlides(slides);
        if (problems.length)
          return `Rejected: ${problems.join("; ")}. Try again.`;
        return addSlides(slides);
      },
    }),
  } satisfies ToolSet;
}

// some openai-compatible providers hand nested tool arguments back as a json
// string instead of an object, and the sdk passes whatever it got straight
// through - so unwrap one layer before anything trusts the shape
function revive(value: unknown): unknown {
  if (typeof value !== "string") return value;
  const s = value.trim();
  if (!s.startsWith("{") && !s.startsWith("[")) return value;
  try {
    return JSON.parse(s);
  } catch {
    return value;
  }
}

// the answer key is optional here even though we ask for it - a question we
// can show but can't mark still beats no question at all
const readableAsk = askLearnerSchema.extend({ grader: graderSchema.optional() });

export type Ask = z.infer<typeof readableAsk> & { toolCallId: string };

/**
 * A parked question we can actually show, or null. Worth checking rather than
 * casting: an unreadable widget used to reach the db and take the whole turn
 * down with it, so the learner got no reply at all.
 */
export function readAsk(call: { toolCallId: string; input: unknown } | undefined): Ask | null {
  if (!call || !call.input || typeof call.input !== "object") return null;

  const raw = { ...(call.input as Record<string, unknown>) };
  raw.widget = revive(raw.widget);
  raw.figure = revive(raw.figure);
  raw.grader = revive(raw.grader);
  if (raw.grader && typeof raw.grader === "object") {
    const g = raw.grader as Record<string, unknown>;
    raw.grader = { ...g, answer: revive(g.answer) };
  }

  const parsed = readableAsk.safeParse(raw);
  return parsed.success ? { toolCallId: call.toolCallId, ...parsed.data } : null;
}

/**
 * What to keep in the model's history. A tool call we dropped can't stay: the
 * next turn would open with a question nothing ever answered, which providers
 * reject outright.
 */
export function historyAfter({
  messages,
  response,
  text,
  dropped,
}: {
  messages: ModelMessage[];
  response: ModelMessage[];
  text: string;
  dropped: boolean;
}): ModelMessage[] {
  if (!dropped) return [...messages, ...response];
  return [...messages, { role: "assistant", content: text || FALLBACK }];
}

export const FALLBACK = "Let me put that another way.";

/** Runs until the agent either answers, acts, or asks the learner something. */
export async function tutorStep({
  model,
  messages,
  tools,
}: {
  model: LanguageModel;
  messages: ModelMessage[];
  tools: ReturnType<typeof tutorTools>;
}) {
  const result = await generateText({
    model,
    system: TUTOR_SYSTEM,
    messages,
    tools,
    stopWhen: stepCountIs(4),
  });

  const call = result.toolCalls.find((c) => c.toolName === "askLearner");
  const ask = readAsk(call);
  const dropped = Boolean(call) && !ask;

  return {
    text: dropped && !result.text ? FALLBACK : result.text,
    // present means we're parked waiting on the learner
    ask: ask ?? undefined,
    messages: historyAfter({
      messages,
      response: result.response.messages,
      text: result.text,
      dropped,
    }),
    usage: result.usage,
  };
}

const repliesSchema = z.object({
  replies: z.array(z.string().max(36)).min(2).max(3),
});

/**
 * Three things the learner might plausibly say next, as tappable chips. Its own
 * small call rather than part of the turn: the turn may end in a tool call, and
 * asking for structured output alongside tools gets you neither reliably.
 */
export async function suggestReplies({
  model,
  transcript,
}: {
  model: LanguageModel;
  transcript: { from: "them" | "you"; text: string }[];
}) {
  const recent = transcript
    .slice(-4)
    .map((l) => `${l.from === "you" ? "Learner" : "Tutor"}: ${l.text}`)
    .join("\n");

  try {
    const { output } = await generateText({
      model,
      system:
        "You suggest what a learner might tap to reply to their tutor. Two or three options, each under six words, in the learner's voice. Vary them: one to push on, one to ask for something different, one to say they're following. No punctuation beyond a question mark.",
      prompt: recent,
      output: Output.object({ schema: repliesSchema }),
    });
    return output.replies;
  } catch {
    // chips are a nicety - never fail a turn over them
    return [];
  }
}

/** Closes out a parked askLearner so the next step can run. */
export function answerMessage(
  toolCallId: string,
  answer: { correct: boolean; said: string },
): ModelMessage {
  return {
    role: "tool",
    content: [
      {
        type: "tool-result",
        toolCallId,
        toolName: "askLearner",
        output: { type: "json", value: answer },
      },
    ],
  };
}
