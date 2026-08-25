import { z } from "zod";

// The slice of the widget/grader space a model is allowed to author. Narrower
// than widgetConfig on purpose: hotspot needs hand-drawn svg paths, partition
// needs cell geometry, figure.plot needs pre-sampled points, and video needs a
// real url - a model gets all four wrong. gen-schema.test.ts asserts every kind
// named here still exists in WidgetConfig.

const labelled = z.object({
  id: z.string().min(1).describe("short stable id, lowercase, no spaces"),
  label: z.string().min(1),
});

const widget = z.discriminatedUnion("kind", [
  z.object({
    kind: z.literal("choice"),
    options: z.array(labelled).min(2).max(6),
    multi: z.boolean().describe("true if more than one option is correct"),
  }),
  z.object({
    kind: z.literal("numeric"),
    unit: z.string().optional(),
    placeholder: z.string().optional(),
  }),
  z.object({
    kind: z.literal("numberLine"),
    min: z.number(),
    max: z.number(),
    step: z.number().positive(),
    ticks: z.array(z.object({ at: z.number(), text: z.string() })).optional(),
  }),
  z.object({
    kind: z.literal("order"),
    items: z.array(labelled).min(2).max(6).describe("shown shuffled; sequence holds the right order"),
  }),
  z.object({
    kind: z.literal("match"),
    lefts: z.array(labelled).min(2).max(5),
    rights: z.array(labelled).min(2).max(5),
  }),
  z.object({
    kind: z.literal("dragToSlot"),
    tokens: z.array(labelled).min(2).max(6),
    slots: z.array(labelled).min(1).max(5),
  }),
  z.object({
    kind: z.literal("mathInput"),
    placeholder: z.string().optional(),
    keys: z.array(z.string()).optional().describe("extra symbol keys, e.g. ['^','sqrt']"),
  }),
  z.object({
    kind: z.literal("blanks"),
    rows: z
      .array(
        z.array(
          z.discriminatedUnion("kind", [
            z.object({ kind: z.literal("text"), text: z.string() }),
            z.object({ kind: z.literal("blank"), id: z.string().min(1) }),
          ]),
        ),
      )
      .min(1),
    bank: z.array(labelled).min(2).max(8).describe("tiles are not used up, two blanks may take the same one"),
  }),
]);

const answer = z.discriminatedUnion("kind", [
  z.object({
    kind: z.literal("choice"),
    correct: z.array(z.string()).min(1).describe("option ids; exactly one unless multi is true"),
  }),
  z.object({
    kind: z.literal("numeric"),
    value: z.number(),
    tolerance: z.number().min(0).describe("0 for exact, otherwise how far off is still right"),
  }),
  z.object({ kind: z.literal("order"), sequence: z.array(z.string()).min(2) }),
  z.object({
    kind: z.literal("match"),
    pairs: z.array(z.object({ left: z.string(), right: z.string() })).min(1),
  }),
  z.object({
    kind: z.literal("predicate"),
    test: z.object({
      kind: z.literal("exprEquals"),
      expr: z.string().describe("any algebraically equivalent answer passes"),
      vars: z.array(z.string()).describe("variables in expr; needs a mathInput widget when non-empty"),
      tolerance: z.number().min(0),
    }),
  }),
]);

export const graderSchema = z.object({
  answer,
  xp: z.number().int().min(1).max(20),
  explanation: z.string().optional().describe("the 'why' shown after answering; never before"),
});

const proseSlide = z.object({
  kind: z.literal("prose"),
  heading: z.string().optional(),
  text: z.string().min(1).describe("plain text; wrap math in $...$"),
});

const interactiveSlide = z.object({
  kind: z.literal("interactive"),
  heading: z.string().optional(),
  prompt: z.string().min(1),
  widget,
});

export const genSlideSchema = z.object({
  body: z.discriminatedUnion("kind", [proseSlide, interactiveSlide]),
  grader: graderSchema.optional().describe("required for interactive, forbidden for prose"),
});

export const genLessonSchema = z.object({
  title: z.string().min(1).max(60),
  slides: z.array(genSlideSchema).min(4).max(8),
});

/**
 * How the companion asks for a graph. It never writes points - it either points
 * at the one already on the slide, or gives an expression the server samples.
 */
export const figureSpec = z.discriminatedUnion("kind", [
  z.object({
    kind: z.literal("slide"),
    xMin: z.number().optional().describe("crop the slide's graph to this window"),
    xMax: z.number().optional(),
  }),
  z.object({
    kind: z.literal("plot"),
    expr: z.string().describe("in terms of x, e.g. 1/(x-3) or 2*x+1"),
    xMin: z.number(),
    xMax: z.number(),
    yMin: z.number(),
    yMax: z.number(),
    xStep: z.number().positive(),
    yStep: z.number().positive(),
  }),
]);

export const askLearnerSchema = z.object({
  prompt: z.string().min(1).describe("the question to put to the learner"),
  figure: figureSpec.optional().describe("a graph to show above the question"),
  widget,
  grader: graderSchema,
});

export type FigureSpec = z.infer<typeof figureSpec>;

export type GenSlide = z.infer<typeof genSlideSchema>;
export type GenLesson = z.infer<typeof genLessonSchema>;
export type AskLearner = z.infer<typeof askLearnerSchema>;

export const GENERATABLE_WIDGETS = [
  "choice",
  "numeric",
  "numberLine",
  "order",
  "match",
  "dragToSlot",
  "mathInput",
  "blanks",
] as const;
