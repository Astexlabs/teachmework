"use node";

import { generateText, stepCountIs, tool, type ModelMessage } from "ai";
import { v } from "convex/values";

import {
  answerMessage,
  FALLBACK,
  historyAfter,
  lessonModel,
  readAsk,
  suggestReplies,
} from "./agent";
import { describeResponse } from "@teachmework/core/lessons/describe";
import { askLearnerSchema } from "@teachmework/core/lessons/gen-schema";
import { gradeSlide } from "@teachmework/core/lessons/grade";
import { samplePlot } from "@teachmework/core/lessons/plot";
import { CHAT_SYSTEM } from "@teachmework/core/lessons/prompt";
import { slideResponse, type SlideResponse } from "@teachmework/core/lessons/schema";
import { internal } from "./_generated/api";
import { internalAction } from "./_generated/server";

/**
 * One turn of a standalone chat. This is the companion's loop with everything
 * slide-shaped taken out: no slide to read, no slide to rewrite, so askLearner
 * is the only tool and the only figure it can draw is one it describes itself.
 */
export const chatTurn = internalAction({
  args: {
    chatId: v.id("learningChats"),
    said: v.optional(v.string()),
    response: v.optional(slideResponse),
  },
  returns: v.null(),
  handler: async (ctx, { chatId, said, response }): Promise<null> => {
    const chat = await ctx.runQuery(internal.chat.read, { chatId });
    if (!chat) return null;

    const prior = JSON.parse(chat.messages) as ModelMessage[];
    const before = chat.transcript;

    // an answer closes the parked call; anything else is just them talking
    let next: ModelMessage;
    let heard: string;
    if (response && chat.pending) {
      const correct = chat.pending.grader
        ? gradeSlide(
            chat.pending.widget,
            chat.pending.grader.answer,
            response as SlideResponse,
          )
        : false;
      heard = describeResponse(chat.pending.widget, response as SlideResponse);
      next = answerMessage(chat.pending.toolCallId, { correct, said: heard });
    } else {
      heard = said ?? "";
      next = { role: "user", content: heard };
    }

    const model = lessonModel();
    const messages = [...prior, next];

    const result = await generateText({
      model,
      system: CHAT_SYSTEM,
      messages,
      tools: {
        askLearner: tool({
          description:
            "Put a question to the learner and wait for their answer. Your default move.",
          inputSchema: askLearnerSchema,
        }),
      },
      stopWhen: stepCountIs(4),
    });

    const call = result.toolCalls.find((c) => c.toolName === "askLearner");
    const ask = readAsk(call);
    const dropped = Boolean(call) && !ask;
    const text = dropped && !result.text ? FALLBACK : result.text;

    const transcript = [
      ...before,
      ...(heard ? [{ from: "you" as const, text: heard }] : []),
      ...(text ? [{ from: "them" as const, text }] : []),
      ...(ask ? [{ from: "them" as const, text: ask.prompt }] : []),
    ];

    // a parked question already gives them something to tap
    const suggestions = ask ? [] : await suggestReplies({ model, transcript });

    await ctx.runMutation(internal.chat.save, {
      chatId,
      messages: JSON.stringify(
        historyAfter({ messages, response: result.response.messages, text: result.text, dropped }),
      ),
      transcript,
      suggestions,
      pending: ask
        ? {
            toolCallId: ask.toolCallId,
            prompt: ask.prompt,
            widget: ask.widget,
            // no slide to point at, so the only figure is one it described
            figure:
              ask.figure?.kind === "plot"
                ? (samplePlot(ask.figure.expr, ask.figure) ?? undefined)
                : undefined,
            grader: ask.grader,
          }
        : undefined,
    });
    return null;
  },
});
