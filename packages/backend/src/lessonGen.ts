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
} from "./agent";
import { describeResponse } from "@teachmework/core/lessons/describe";
import type { FigureSpec, GenSlide } from "@teachmework/core/lessons/gen-schema";
import { gradeSlide } from "@teachmework/core/lessons/grade";
import { saidPlainly } from "@teachmework/core/lessons/failure";
import { MAX_GENS_PER_DAY } from "@teachmework/core/lessons/limits";
import { cropPlot, samplePlot } from "@teachmework/core/lessons/plot";
import { LESSON_SYSTEM, PROMPT_VERSION, TEST_SYSTEM } from "@teachmework/core/lessons/prompt";
import type { Figure, SlideBody } from "@teachmework/core/lessons/schema";
import {
  figure,
  slideResponse,
  widgetConfig,
  type SlideResponse,
  type WidgetConfig,
} from "@teachmework/core/lessons/schema";
import { internal } from "./_generated/api";
import { Id } from "./_generated/dataModel";
import { ActionCtx, action, internalAction } from "./_generated/server";

const MAX_REQUEST = 400;

// These handlers reach for `internal`, which resolves back through the
// generated api to this very file. Without an explicit return type tsc gives up
// and types the whole module any, which quietly widens every useQuery in the app.
async function gate(ctx: ActionCtx) {
  const identity = await ctx.auth.getUserIdentity();
  if (!identity) throw new Error("not signed in");

  const used = await ctx.runQuery(internal.lessonGenWrite.usageToday, {
    clerkId: identity.subject,
    now: Date.now(),
  });
  if (used >= MAX_GENS_PER_DAY) {
    throw new Error("that's your lot for today - come back tomorrow");
  }

  return identity.subject;
}

const trim = (s: string) => s.trim().slice(0, MAX_REQUEST);

/**
 * What the model is actually asked to work from. A plain request is its own
 * prompt; a chat or an earlier lesson is stitched into one here so the job row
 * can keep `request` short enough to show back to the learner.
 */
async function sourceFor(
  ctx: ActionCtx,
  job: {
    request: string;
    mode: "lesson" | "test";
    chatId: Id<"learningChats"> | null;
    sourceLessonId: Id<"learningLessons"> | null;
  },
): Promise<string> {
  if (job.chatId) {
    const chat = await ctx.runQuery(internal.chat.read, { chatId: job.chatId });
    if (chat?.transcript.length) {
      const said = chat.transcript
        .map((l) => `${l.from === "you" ? "Learner" : "You"}: ${l.text}`)
        .join("\n");
      return `Below is a conversation you had with this learner. Build the lesson it was reaching for - cover what they were trying to understand, at the level the conversation showed they are at.\n\n${said}`;
    }
  }

  if (job.sourceLessonId) {
    const slides = await ctx.runQuery(internal.lessonGenWrite.lessonSource, {
      lessonId: job.sourceLessonId,
    });
    if (slides) {
      return `Set a practice paper on the lesson below. Test the same ideas, but do not reuse its questions or its numbers.\n\n${slides.title}\n${slides.body}`;
    }
  }

  return job.request;
}

/**
 * The build, run off a scheduled job rather than a call the browser is holding
 * open. Nothing here talks to the client - it reports into the job row, which
 * is what the composer watches, so closing the tab or refreshing mid-build
 * rejoins it instead of losing it.
 */
export const runJob = internalAction({
  args: { jobId: v.id("learningGenJobs") },
  returns: v.null(),
  handler: async (ctx, { jobId }): Promise<null> => {
    const job = await ctx.runQuery(internal.lessonJobs.read, { jobId });
    if (!job) return null;

    const pick = job.model ?? undefined;
    const started = Date.now();
    let raw = "";

    // the long context lives behind an id so the job row stays showable
    const request = await sourceFor(ctx, job);

    const settle = async (
      out: { lessonId?: Id<"learningLessons">; courseSlug?: string; problem?: string },
    ) => {
      await ctx.runMutation(internal.lessonJobs.finish, { jobId, ...out });
      const wants = await ctx.runQuery(internal.notifPrefs.allows, {
        clerkId: job.clerkId,
      });
      if (job.notify && wants.lessonReady) {
        await ctx.runAction(internal.push.tell, {
          clerkId: job.clerkId,
          title: out.lessonId ? "Your lesson is ready" : "That one didn't work out",
          body: out.lessonId ? job.request : (out.problem ?? "Try asking again"),
          href:
            out.lessonId && out.courseSlug
              ? `/courses/${out.courseSlug}/lessons/${out.lessonId}`
              : "/courses",
          tag: `lesson-${jobId}`,
        });
      }
      return null;
    };

    let built;
    try {
      built = await buildLesson({
        model: lessonModel(pick),
        system: job.mode === "test" ? TEST_SYSTEM : LESSON_SYSTEM,
        request,
        onAttempt: (text) => {
          raw = text;
        },
      });
    } catch (err) {
      // the raw thing goes in the row for us, never to the learner
      await ctx.runMutation(internal.lessonGenWrite.recordLesson, {
        clerkId: job.clerkId,
        request: job.request,
        model: modelId(pick),
        promptVersion: PROMPT_VERSION,
        raw,
        kind: job.mode,
        attempts: 1,
        errors: [String(err)],
        ms: Date.now() - started,
        outcome: "error",
      });
      return settle({ problem: saidPlainly(err) });
    }

    const saved = await ctx.runMutation(internal.lessonGenWrite.recordLesson, {
      clerkId: job.clerkId,
      request: job.request,
      model: modelId(pick),
      promptVersion: PROMPT_VERSION,
      raw,
      attempts: built.attempts,
      errors: built.errors,
      ms: Date.now() - started,
      tokensIn: built.usage?.inputTokens,
      tokensOut: built.usage?.outputTokens,
      kind: job.mode,
      outcome: built.lesson ? "accepted" : "invalid",
      lesson: built.lesson
        ? (built.lesson as { title: string; slides: GenSlide[] })
        : undefined,
    });

    if (!saved.lessonId || !saved.courseSlug) {
      return settle({ problem: "couldn't get that one right - try asking a different way" });
    }
    if (job.chatId) {
      await ctx.runMutation(internal.chat.linkLesson, {
        chatId: job.chatId,
        lessonId: saved.lessonId,
      });
    }
    return settle({ lessonId: saved.lessonId, courseSlug: saved.courseSlug });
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
