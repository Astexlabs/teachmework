"use node";

import type { ModelMessage } from "ai";
import { v } from "convex/values";

import {
  answerMessage,
  buildLesson,
  lessonModel,
  modelId,
  suggestReplies,
  tutorStep,
  tutorTools,
} from "../../lib/lessons/agent";
import { describeResponse } from "../../lib/lessons/describe";
import type { FigureSpec, GenSlide } from "../../lib/lessons/gen-schema";
import { gradeSlide } from "../../lib/lessons/grade";
import { MAX_GENS_PER_DAY } from "../../lib/lessons/limits";
import { cropPlot, samplePlot } from "../../lib/lessons/plot";
import { PROMPT_VERSION } from "../../lib/lessons/prompt";
import type { Figure, SlideBody } from "../../lib/lessons/schema";
import {
  figure,
  slideResponse,
  widgetConfig,
  type SlideResponse,
  type WidgetConfig,
} from "../../lib/lessons/schema";
import { internal } from "./_generated/api";
import { Id } from "./_generated/dataModel";
import { ActionCtx, action } from "./_generated/server";

const MAX_REQUEST = 400;

// These handlers reach for `internal`, which resolves back through the
// generated api to this very file. Without an explicit return type tsc gives up
// and types the whole module any, which quietly widens every useQuery in the app.
type LessonResult = {
  lessonId: Id<"learningLessons"> | null;
  courseSlug: string | null;
  problem: string | null;
};

async function gate(ctx: ActionCtx) {
  const identity = await ctx.auth.getUserIdentity();
  if (!identity) throw new Error("not signed in");

  const used = await ctx.runQuery(internal.lessonGenWrite.usageToday, {
    clerkId: identity.subject,
    now: Date.now(),
  });

  const maxGens =
    process.env.NODE_ENV === "development" ? 999999 : MAX_GENS_PER_DAY;
  if (used >= 9999999999)
    throw new Error("that's your lot for today - come back tomorrow");

  return identity.subject;
}

const trim = (s: string) => s.trim().slice(0, MAX_REQUEST);

export const generateLesson = action({
  args: { request: v.string(), model: v.optional(v.string()) },
  returns: v.object({
    lessonId: v.union(v.id("learningLessons"), v.null()),
    courseSlug: v.union(v.string(), v.null()),
    problem: v.union(v.string(), v.null()),
  }),
  handler: async (ctx, args): Promise<LessonResult> => {
    const clerkId = await gate(ctx);
    const request = trim(args.request);
    if (!request) throw new Error("say what you'd like to learn");

    const model = lessonModel(args.model);
    const name = modelId(args.model);
    const started = Date.now();
    let raw = "";

    let out;
    try {
      out = await buildLesson({
        model,
        request,
        onAttempt: (text) => {
          raw = text;
        },
      });
    } catch (err) {
      await ctx.runMutation(internal.lessonGenWrite.recordLesson, {
        clerkId,
        request,
        model: name,
        promptVersion: PROMPT_VERSION,
        raw,
        attempts: 1,
        errors: [String(err)],
        ms: Date.now() - started,
        outcome: "error",
      });
      throw new Error(`couldn't build that one - try again (${String(err)})`);
    }

    const saved = await ctx.runMutation(internal.lessonGenWrite.recordLesson, {
      clerkId,
      request,
      model: name,
      promptVersion: PROMPT_VERSION,
      raw,
      attempts: out.attempts,
      errors: out.errors,
      ms: Date.now() - started,
      tokensIn: out.usage?.inputTokens,
      tokensOut: out.usage?.outputTokens,
      outcome: out.lesson ? "accepted" : "invalid",
      lesson: out.lesson
        ? (out.lesson as { title: string; slides: GenSlide[] })
        : undefined,
    });

    return {
      lessonId: saved.lessonId,
      courseSlug: saved.courseSlug,
      problem: out.lesson
        ? null
        : "couldn't get that one right - try asking a different way",
    };
  },
});

// Explicit so the ai sdk's inferred types never reach the generated api - left
// open they widen fullApi to any and every useQuery in the app loses its types.
const turnResult = v.object({
  sessionId: v.id("learningTutorSessions"),
  text: v.string(),
  ask: v.union(
    v.null(),
    v.object({
      prompt: v.string(),
      widget: widgetConfig,
      figure: v.optional(figure),
    }),
  ),
  // what this turn wrote, so the sheet can offer to keep or bin it
  made: v.array(v.id("learningSlides")),
  transcript: v.array(
    v.object({
      from: v.union(v.literal("them"), v.literal("you")),
      text: v.string(),
    }),
  ),
  suggestions: v.array(v.string()),
});

type Parked = {
  sessionId: Id<"learningTutorSessions">;
  text: string;
  ask: { prompt: string; widget: WidgetConfig; figure?: Figure } | null;
  made: Id<"learningSlides">[];
  transcript: { from: "them" | "you"; text: string }[];
  suggestions: string[];
};

// One turn of the companion loop: run the agent, write whatever it produced,
// and either park on a question or hand back what it said.
async function runTurn(
  ctx: ActionCtx,
  clerkId: string,
  slideId: Id<"learningSlides">,
  messages: ModelMessage[],
  said: string,
  before: { from: "them" | "you"; text: string }[],
  sessionId?: Id<"learningTutorSessions">,
  pick?: string,
): Promise<Parked> {
  const context = await ctx.runQuery(internal.lessonGenWrite.tutorContext, {
    clerkId,
    slideId,
  });
  if (!context) throw new Error("slide not found");

  const model = lessonModel(pick);
  const name = modelId(pick);
  const started = Date.now();
  const made: Id<"learningSlides">[] = [];

  const write = (slides: GenSlide[], variantOf?: Id<"learningSlides">) =>
    ctx
      .runMutation(internal.lessonGenWrite.insertGenerated, {
        clerkId,
        lessonId: context.slide.lessonId,
        slides,
        variantOf,
        baseOrder: context.slide.order,
      })
      .then((ids) => {
        made.push(...ids);
        return ids;
      });

  const tools = tutorTools({
    rework: async (slide) => {
      await write([slide], slideId);
      return "Done - the learner is looking at your version now.";
    },
    addSlides: async (slides) => {
      await write(slides);
      return "Done - those are in front of the slide now.";
    },
  });

  const step = await tutorStep({ model, messages, tools });

  // the learner's line, then whatever the companion said or asked back
  const transcript = [
    ...before,
    ...(said ? [{ from: "you" as const, text: said }] : []),
    ...(step.text ? [{ from: "them" as const, text: step.text }] : []),
    ...(step.ask ? [{ from: "them" as const, text: step.ask.prompt }] : []),
  ];

  // only worth asking when the learner's next move is to type; a parked
  // question already gives them a widget to answer with
  const suggestions = step.ask
    ? []
    : await suggestReplies({ model, transcript });

  const savedId = await ctx.runMutation(internal.lessonGenWrite.saveTutor, {
    sessionId,
    clerkId,
    lessonId: context.slide.lessonId,
    slideId,
    messages: JSON.stringify(step.messages),
    transcript,
    suggestions,
    pending: step.ask
      ? {
          toolCallId: step.ask.toolCallId,
          prompt: step.ask.prompt,
          widget: step.ask.widget,
          figure: resolveFigure(step.ask.figure, context.slide.body),
          grader: step.ask.grader,
        }
      : undefined,
    status: "open",
  });

  await ctx.runMutation(internal.lessonGenWrite.recordAdapt, {
    clerkId,
    request: said || lastUserText(messages),
    lessonId: context.slide.lessonId,
    slideId,
    model: name,
    promptVersion: PROMPT_VERSION,
    raw: JSON.stringify({ text: step.text, ask: step.ask ?? null }),
    attempts: 1,
    errors: [],
    ms: Date.now() - started,
    tokensIn: step.usage?.inputTokens,
    tokensOut: step.usage?.outputTokens,
    outcome: "accepted",
    slideIds: made,
  });

  return {
    sessionId: savedId,
    text: step.text,
    ask: step.ask
      ? {
          prompt: step.ask.prompt,
          widget: step.ask.widget,
          figure: resolveFigure(step.ask.figure, context.slide.body),
        }
      : null,
    made,
    transcript,
    suggestions,
  };
}

/**
 * Turns the companion's request for a graph into an actual one. It only ever
 * names an expression or points at the slide's own plot - the points are worked
 * out here, because a model writing 160 coordinates writes a wrong graph.
 */
function resolveFigure(
  spec: FigureSpec | undefined,
  body: SlideBody,
): Figure | undefined {
  if (!spec) return undefined;

  if (spec.kind === "plot") {
    return samplePlot(spec.expr, spec) ?? undefined;
  }

  const onSlide = "figure" in body ? body.figure : undefined;
  if (onSlide?.kind !== "plot") return undefined;
  if (spec.xMin === undefined || spec.xMax === undefined) return onSlide;
  return cropPlot(onSlide, spec.xMin, spec.xMax) ?? onSlide;
}

function lastUserText(messages: ModelMessage[]) {
  for (let i = messages.length - 1; i >= 0; i--) {
    const m = messages[i];
    if (m.role === "user" && typeof m.content === "string") return m.content;
  }
  return "";
}

export const askTutor = action({
  args: {
    slideId: v.id("learningSlides"),
    message: v.string(),
    model: v.optional(v.string()),
  },
  returns: turnResult,
  handler: async (ctx, { slideId, message, model }): Promise<Parked> => {
    const clerkId = await gate(ctx);
    const context = await ctx.runQuery(internal.lessonGenWrite.tutorContext, {
      clerkId,
      slideId,
    });
    if (!context) throw new Error("slide not found");

    const prior: ModelMessage[] = context.session
      ? (JSON.parse(context.session.messages) as ModelMessage[])
      : [];

    // the agent can't see the slide the learner is looking at, so say it plainly
    const opening =
      prior.length === 0
        ? `The learner is stuck on this slide:\n${JSON.stringify(context.slide.body)}\nThe answer key is ${JSON.stringify(context.slide.grader ?? null)}.\nThey have got it wrong ${context.misses} time(s) so far.\n\nThey said: ${trim(message) || "(nothing yet - they just opened you)"}`
        : trim(message);

    return runTurn(
      ctx,
      clerkId,
      slideId,
      [...prior, { role: "user", content: opening }],
      trim(message),
      context.session?.transcript ?? [],
      context.session?._id,
      model,
    );
  },
});

export const answerTutor = action({
  args: {
    slideId: v.id("learningSlides"),
    response: slideResponse,
    model: v.optional(v.string()),
  },
  returns: turnResult,
  handler: async (ctx, { slideId, response, model }): Promise<Parked> => {
    const clerkId = await gate(ctx);
    const context = await ctx.runQuery(internal.lessonGenWrite.tutorContext, {
      clerkId,
      slideId,
    });
    if (!context?.session?.pending) throw new Error("nothing to answer");

    const { pending } = context.session;
    const correct = pending.grader
      ? gradeSlide(
          pending.widget,
          pending.grader.answer,
          response as SlideResponse,
        )
      : false;

    const said = describeResponse(pending.widget, response as SlideResponse);
    const prior = JSON.parse(context.session.messages) as ModelMessage[];
    return runTurn(
      ctx,
      clerkId,
      slideId,
      [...prior, answerMessage(pending.toolCallId, { correct, said })],
      said,
      context.session.transcript ?? [],
      context.session._id,
      model,
    );
  },
});
