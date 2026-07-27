import { createOpenAICompatible } from "@ai-sdk/openai-compatible";
import {
  generateText,
  Output,
  stepCountIs,
  tool,
  type LanguageModel,
  type ModelMessage,
  type ToolSet,
} from "ai";
import { z } from "zod";

import { checkSlide } from "./check";
import { askLearnerSchema, genLessonSchema, genSlideSchema, type GenSlide } from "./gen-schema";
import { LESSON_SYSTEM, TUTOR_SYSTEM } from "./prompt";
import type { Grader, SlideBody } from "./schema";

/** Plain id for logs and generation rows - never the provider object. */
export function modelId(): string {
  const id = process.env.LESSON_MODEL;
  if (!id) throw new Error("LESSON_MODEL isn't set - pick a model id");
  return id;
}

/**
 * Two ways in, both driven by env so swapping provider is a config change:
 * set LESSON_BASE_URL and you get that openai-compatible endpoint, leave it
 * unset and the id goes to the ai gateway as "provider/model".
 */
export function lessonModel(): LanguageModel {
  const id = modelId();
  const baseURL = process.env.LESSON_BASE_URL;
  if (!baseURL) return id;

  const apiKey = process.env.LESSON_API_KEY;
  if (!apiKey) throw new Error("LESSON_API_KEY isn't set for LESSON_BASE_URL");

  return createOpenAICompatible({
    name: "lesson",
    baseURL,
    apiKey,
  }).chatModel(id);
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
  onAttempt?: (raw: string) => void;
};

/**
 * One lesson, retried once with its own mistakes handed back. Two shots is the
 * whole budget - a model that can't fix a listed id mismatch on the second go
 * isn't going to on the third.
 */
export async function buildLesson({ model, request, onAttempt }: LessonRun) {
  const messages: ModelMessage[] = [{ role: "user", content: request }];
  const errors: string[] = [];
  let attempts = 0;

  for (let i = 0; i < 2; i++) {
    attempts++;
    const result = await generateText({
      model,
      system: LESSON_SYSTEM,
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
      description: "Replace the slide they're stuck on with a clearer version of the same idea.",
      inputSchema: genSlideSchema,
      execute: async (slide) => {
        const problems = checkSlide(asSlide(slide));
        if (problems.length) return `Rejected: ${problems.join("; ")}. Try again.`;
        return rework(slide);
      },
    }),
    addSlides: tool({
      description: "Put one to three gentler slides in front of the one they're stuck on.",
      inputSchema: z.object({ slides: z.array(genSlideSchema).min(1).max(3) }),
      execute: async ({ slides }) => {
        const problems = badSlides(slides);
        if (problems.length) return `Rejected: ${problems.join("; ")}. Try again.`;
        return addSlides(slides);
      },
    }),
  } satisfies ToolSet;
}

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

  const ask = result.toolCalls.find((c) => c.toolName === "askLearner");

  return {
    text: result.text,
    // present means we're parked waiting on the learner
    ask: ask && {
      toolCallId: ask.toolCallId,
      ...(ask.input as z.infer<typeof askLearnerSchema>),
    },
    messages: [...messages, ...result.response.messages],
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
