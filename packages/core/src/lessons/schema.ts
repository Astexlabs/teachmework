import { Infer, v } from "convex/values";

const labelled = v.object({ id: v.string(), label: v.string() });

// Cells live in a unit square so a cell's area is just w*h - that's what lets
// partition grading compare summed area instead of one blessed cell set.
const cell = v.object({
  id: v.string(),
  x: v.number(),
  y: v.number(),
  w: v.number(),
  h: v.number(),
});

const pair = v.object({ left: v.string(), right: v.string() });

export const widgetConfig = v.union(
  v.object({
    kind: v.literal("choice"),
    options: v.array(labelled),
    multi: v.boolean(),
  }),
  v.object({
    kind: v.literal("partition"),
    cells: v.array(cell),
  }),
  v.object({
    kind: v.literal("numeric"),
    unit: v.optional(v.string()),
    placeholder: v.optional(v.string()),
  }),
  v.object({
    kind: v.literal("order"),
    items: v.array(labelled),
  }),
  v.object({
    kind: v.literal("match"),
    lefts: v.array(labelled),
    rights: v.array(labelled),
  }),
  // The three below are new renderers over graders that already exist, so they
  // add no arms to the answer/response unions - see gradeSlide.
  v.object({
    kind: v.literal("numberLine"),
    min: v.number(),
    max: v.number(),
    step: v.number(),
    ticks: v.optional(v.array(v.object({ at: v.number(), text: v.string() }))),
  }),
  v.object({
    kind: v.literal("hotspot"),
    viewBox: v.string(),
    multi: v.boolean(),
    regions: v.array(
      v.object({
        id: v.string(),
        d: v.string(),
        label: v.optional(v.string()),
      }),
    ),
  }),
  v.object({
    kind: v.literal("dragToSlot"),
    tokens: v.array(labelled),
    slots: v.array(labelled),
  }),
  // Fill-in-the-blank over a token bank. Tokens are NOT consumed - two blanks
  // can take the same tile, which is the usual case for f(-1) and f(1).
  v.object({
    kind: v.literal("mathInput"),
    placeholder: v.optional(v.string()),
    keys: v.optional(v.array(v.string())),
  }),
  v.object({
    kind: v.literal("blanks"),
    rows: v.array(
      v.array(
        v.union(
          v.object({ kind: v.literal("text"), text: v.string() }),
          v.object({ kind: v.literal("blank"), id: v.string() }),
        ),
      ),
    ),
    bank: v.array(labelled),
  }),
);

// Display-only. Sampled server-side at seed time so nothing has to parse or
// evaluate an expression string at render.
export const figure = v.union(
  v.object({
    kind: v.literal("plot"),
    points: v.array(v.object({ x: v.number(), y: v.number() })),
    xMin: v.number(),
    xMax: v.number(),
    yMin: v.number(),
    yMax: v.number(),
    xStep: v.number(),
    yStep: v.number(),
  }),
);

export const slideBody = v.union(
  v.object({
    kind: v.literal("prose"),
    heading: v.optional(v.string()),
    text: v.string(),
    figure: v.optional(figure),
  }),
  v.object({
    kind: v.literal("video"),
    heading: v.optional(v.string()),
    url: v.string(),
    caption: v.optional(v.string()),
  }),
  v.object({
    kind: v.literal("interactive"),
    heading: v.optional(v.string()),
    prompt: v.string(),
    figure: v.optional(figure),
    widget: widgetConfig,
  }),
);

const answer = v.union(
  v.object({ kind: v.literal("choice"), correct: v.array(v.string()) }),
  v.object({
    kind: v.literal("partition"),
    targetArea: v.number(),
    tolerance: v.number(),
  }),
  v.object({
    kind: v.literal("numeric"),
    value: v.number(),
    tolerance: v.number(),
  }),
  v.object({ kind: v.literal("order"), sequence: v.array(v.string()) }),
  v.object({ kind: v.literal("match"), pairs: v.array(pair) }),
  // Grades a property of the answer instead of comparing it to one blessed
  // value, so any equivalent form passes.
  v.object({
    kind: v.literal("predicate"),
    test: v.union(
      v.object({
        kind: v.literal("exprEquals"),
        expr: v.string(),
        vars: v.array(v.string()),
        tolerance: v.number(),
      }),
    ),
  }),
);

// Never returned by any query. `explanation` rides along because revealing the
// "Why?" copy before a submit would hand over the answer.
export const grader = v.object({
  answer,
  xp: v.number(),
  explanation: v.optional(v.string()),
});

export const slideResponse = v.union(
  v.object({ kind: v.literal("choice"), selected: v.array(v.string()) }),
  v.object({ kind: v.literal("partition"), selected: v.array(v.string()) }),
  v.object({ kind: v.literal("numeric"), value: v.number() }),
  v.object({ kind: v.literal("order"), sequence: v.array(v.string()) }),
  v.object({ kind: v.literal("match"), pairs: v.array(pair) }),
  v.object({ kind: v.literal("expression"), text: v.string() }),
);

export type WidgetConfig = Infer<typeof widgetConfig>;
export type WidgetKind = WidgetConfig["kind"];
export type SlideBody = Infer<typeof slideBody>;
export type Grader = Infer<typeof grader>;
export type Answer = Infer<typeof answer>;
export type SlideResponse = Infer<typeof slideResponse>;
export type Cell = Infer<typeof cell>;
export type Pair = Infer<typeof pair>;
export type Figure = Infer<typeof figure>;

export const emptyResponse = (widget: WidgetConfig): SlideResponse => {
  switch (widget.kind) {
    case "choice":
    case "hotspot":
      return { kind: "choice", selected: [] };
    case "partition":
      return { kind: "partition", selected: [] };
    case "numeric":
    case "numberLine":
      return { kind: "numeric", value: Number.NaN };
    case "mathInput":
      return { kind: "expression", text: "" };
    case "order":
      return { kind: "order", sequence: widget.items.map((i) => i.id) };
    case "match":
    case "dragToSlot":
    case "blanks":
      return { kind: "match", pairs: [] };
  }
};

export const isAnswered = (res: SlideResponse) => {
  switch (res.kind) {
    case "choice":
    case "partition":
      return res.selected.length > 0;
    case "numeric":
      return Number.isFinite(res.value);
    case "order":
      return res.sequence.length > 0;
    case "match":
      return res.pairs.length > 0;
    case "expression":
      return res.text.trim().length > 0;
  }
};
