import type { Cell, Grader, SlideBody } from "@teachmework/core/lessons/schema";
import { internalMutation, MutationCtx } from "./_generated/server";
import { Id } from "./_generated/dataModel";

const slugify = (title: string) =>
  title.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");

type SeedSlide = { body: SlideBody; grader?: Grader };

// an evenly split grid, left-to-right then top-to-bottom
const grid = (cols: number, rows: number): Cell[] =>
  Array.from({ length: cols * rows }, (_, i) => ({
    id: `c${i}`,
    x: (i % cols) / cols,
    y: Math.floor(i / cols) / rows,
    w: 1 / cols,
    h: 1 / rows,
  }));

// equal tap columns that sit under a plot - the curve is the picture, these
// are just the x-intervals you can select
// inset by the same PAD the plot uses, so strip edges land on the plot's own
// x-axis ends and interval k really does sit under the curve it names
const strips = (n: number, w = 400, h = 56, pad = 6) =>
  Array.from({ length: n }, (_, i) => {
    const cw = (w - pad * 2) / n;
    const x = pad + i * cw;
    return {
      id: `i${i}`,
      label: `interval ${i + 1}`,
      d: `M${x} 0h${cw}V${h}H${x}z`,
    };
  });

// sampled here rather than shipped as an expression - nothing on the client
// has to parse or evaluate anything to draw the curve
const plot = (
  f: (x: number) => number,
  xMin: number,
  xMax: number,
  yMin: number,
  yMax: number,
  xStep = 1,
  yStep = 2,
) => ({
  kind: "plot" as const,
  points: Array.from({ length: 161 }, (_, i) => {
    const x = xMin + (i / 160) * (xMax - xMin);
    return { x: Number(x.toFixed(4)), y: Number(f(x).toFixed(4)) };
  }).filter((p) => p.y >= yMin && p.y <= yMax),
  xMin,
  xMax,
  yMin,
  yMax,
  xStep,
  yStep,
});

const placeholderSlides = (title: string): SeedSlide[] => [
  {
    body: {
      kind: "prose",
      heading: title,
      text: `We're still writing this one. Here's a quick check to keep your streak alive.`,
    },
  },
  {
    body: {
      kind: "interactive",
      prompt: `Ready to keep going with ${title}?`,
      widget: {
        kind: "choice",
        multi: false,
        options: [
          { id: "yes", label: "Yes, keep going" },
          { id: "no", label: "Not yet" },
        ],
      },
    },
    grader: {
      answer: { kind: "choice", correct: ["yes"] },
      xp: 5,
      explanation: "That's the spirit.",
    },
  },
];

type SeedLesson = { title: string; kind: "lesson" | "quiz"; slides?: SeedSlide[] };
type SeedLevel = { title: string; lessons: SeedLesson[] };
type SeedCourse = { title: string; description: string; isNew?: boolean; levels: SeedLevel[] };
type SeedPath = {
  title: string;
  description: string;
  category: string;
  level: "Beginner" | "Intermediate" | "Advanced";
  tint: string;
  icon: string;
  courses: SeedCourse[];
};

const catalogue: SeedPath[] = [
  {
    title: "Exploring Data Visually",
    description: "Read charts like a pro and turn raw numbers into a story anyone can follow.",
    category: "Data Science",
    level: "Beginner" as const,
    tint: "#f2d4c0",
    icon: "dataScience",
    courses: [
      {
        title: "Reading Bar Charts & Pie Charts",
        description: "The two most common chart types, and how to read them at a glance.",
        isNew: true,
        levels: [
          {
            title: "Getting Started with Charts",
            lessons: [
              { title: "Reading Bar Charts", kind: "lesson" as const },
              { title: "Comparing Categories with Bars", kind: "lesson" as const },
              { title: "Pie Charts: Parts of a Whole", kind: "lesson" as const },
              { title: "Chart Reading Quiz", kind: "quiz" as const },
            ],
          },
          {
            title: "Making Your Own Charts",
            lessons: [
              { title: "Choosing the Right Chart Type", kind: "lesson" as const },
              { title: "Drawing Bar Charts by Hand", kind: "lesson" as const },
              { title: "Common Chart Mistakes", kind: "lesson" as const },
              { title: "Chart Creation Quiz", kind: "quiz" as const },
            ],
          },
        ],
      },
      {
        title: "Distributions",
        description: "What a distribution tells you about a dataset before you touch a formula.",
        levels: [
          {
            title: "What's a Distribution",
            lessons: [
              { title: "What Is a Distribution", kind: "lesson" as const },
              { title: "Mean, Median & Mode", kind: "lesson" as const },
              { title: "Spotting Skew", kind: "lesson" as const },
              { title: "Distribution Basics Quiz", kind: "quiz" as const },
            ],
          },
          {
            title: "Measuring Spread",
            lessons: [
              { title: "Range & Interquartile Range", kind: "lesson" as const },
              { title: "Standard Deviation Intuition", kind: "lesson" as const },
              { title: "The Normal Distribution", kind: "lesson" as const },
              { title: "Measuring Spread Quiz", kind: "quiz" as const },
            ],
          },
        ],
      },
      {
        title: "Correlation & Causation",
        description: "Why two lines moving together doesn't mean one causes the other.",
        levels: [
          {
            title: "Connecting the Dots",
            lessons: [
              { title: "Scatter Plots", kind: "lesson" as const },
              { title: "Correlation Basics", kind: "lesson" as const },
              { title: "Strength of Correlation", kind: "lesson" as const },
              { title: "Correlation Quiz", kind: "quiz" as const },
            ],
          },
          {
            title: "Cause vs Coincidence",
            lessons: [
              { title: "Why Correlation Isn't Causation", kind: "lesson" as const },
              { title: "Confounding Variables", kind: "lesson" as const },
              { title: "Spurious Correlations", kind: "lesson" as const },
              { title: "Causation Quiz", kind: "quiz" as const },
            ],
          },
        ],
      },
    ],
  },
  {
    title: "Algebra Foundations",
    description: "Build real number sense before tackling equations - variables, expressions, and beyond.",
    category: "Mathematics",
    level: "Beginner" as const,
    tint: "#b9bde0",
    icon: "math",
    courses: [
      {
        title: "Calculus Foundations",
        description: "Functions, limits and derivatives - the ideas behind the rules.",
        isNew: true,
        levels: [
          {
            title: "Functions & Graphs",
            lessons: [
              {
                title: "Domain and Range",
                kind: "lesson" as const,
                slides: [
                  {
                    body: {
                      kind: "prose",
                      heading: "Domain and Range",
                      text: "The domain is every input a function will accept. The range is everything it can hand back. Most of calculus starts by asking where a function is even defined.",
                    },
                  },
                  {
                    body: {
                      kind: "interactive",
                      heading: "Domain and Range",
                      prompt: "$f(x)=\\sqrt{x-3}$. Mark the smallest $x$ in the domain.",
                      widget: {
                        kind: "numberLine",
                        min: 0,
                        max: 8,
                        step: 0.5,
                        ticks: [
                          { at: 0, text: "0" },
                          { at: 2, text: "2" },
                          { at: 4, text: "4" },
                          { at: 6, text: "6" },
                          { at: 8, text: "8" },
                        ],
                      },
                    },
                    grader: {
                      answer: { kind: "numeric", value: 3, tolerance: 0 },
                      xp: 15,
                      explanation: "A square root needs a non-negative inside, so $x-3\\ge 0$, giving $x\\ge 3$.",
                    },
                  },
                  {
                    body: {
                      kind: "interactive",
                      prompt: "What is the range of $f(x)=x^2+1$?",
                      widget: {
                        kind: "choice",
                        multi: false,
                        options: [
                          { id: "a", label: "all real numbers" },
                          { id: "b", label: "$y \\ge 1$" },
                          { id: "c", label: "$y > 0$" },
                        ],
                      },
                    },
                    grader: {
                      answer: { kind: "choice", correct: ["b"] },
                      xp: 15,
                      explanation: "$x^2$ is never negative, so the smallest output is $1$, hit at $x=0$.",
                    },
                  },
                ],
              },
              {
                title: "Reading a Graph",
                kind: "lesson" as const,
                slides: [
                  {
                    body: {
                      kind: "prose",
                      heading: "Reading a Graph",
                      text: "Before differentiating anything, you should be able to point at where a curve climbs, falls, and turns.",
                    },
                  },
                  {
                    body: {
                      kind: "interactive",
                      prompt: "$f(x)=x^2-4x+5$, split into four intervals from $x=0$ to $x=4$. Tap every interval where $f$ is decreasing.",
                      figure: plot((x) => x * x - 4 * x + 5, 0, 4, 0, 6, 1, 1),
                      widget: {
                        kind: "hotspot",
                        viewBox: "0 0 400 56",
                        multi: true,
                        regions: strips(4),
                      },
                    },
                    grader: {
                      answer: { kind: "choice", correct: ["i0", "i1"] },
                      xp: 15,
                      explanation: "$f'(x)=2x-4$ is negative until $x=2$, so $f$ falls across the first two intervals and climbs after.",
                    },
                  },
                  {
                    body: {
                      kind: "interactive",
                      prompt: "At what $x$ does $f(x)=x^2-4x+3$ reach its vertex?",
                      widget: { kind: "numeric" },
                    },
                    grader: {
                      answer: { kind: "numeric", value: 2, tolerance: 0 },
                      xp: 15,
                      explanation: "The vertex sits at $x=-\\frac{b}{2a}=\\frac{4}{2}=2$.",
                    },
                  },
                ],
              },
              {
                title: "Points on a Curve",
                kind: "lesson" as const,
                slides: [
                  {
                    body: {
                      kind: "prose",
                      heading: "Points on a Curve",
                      text: "A point sits on the graph of $p$ exactly when its coordinates satisfy $y=p(x)$. Read one off the picture, or work it out from the rule.",
                      figure: plot((x) => x ** 4 - 4 * x ** 2, -2.4, 2.4, -5, 6, 1, 2),
                    },
                  },
                  {
                    body: {
                      kind: "interactive",
                      prompt: "Complete the coordinate pairs so the points are on the graph of $p(x)=x^4-4x^2$.",
                      figure: plot((x) => x ** 4 - 4 * x ** 2, -2.4, 2.4, -5, 6, 1, 2),
                      widget: {
                        kind: "blanks",
                        rows: [
                          [
                            { kind: "text", text: "$(-1,\\;$" },
                            { kind: "blank", id: "b0" },
                            { kind: "text", text: "$)$" },
                          ],
                          [
                            { kind: "text", text: "$(1,\\;$" },
                            { kind: "blank", id: "b1" },
                            { kind: "text", text: "$)$" },
                          ],
                        ],
                        bank: [
                          { id: "n-4", label: "$-4$" },
                          { id: "n-3", label: "$-3$" },
                          { id: "n-2", label: "$-2$" },
                          { id: "n-1", label: "$-1$" },
                          { id: "n0", label: "$0$" },
                          { id: "n1", label: "$1$" },
                          { id: "n3", label: "$3$" },
                        ],
                      },
                    },
                    grader: {
                      answer: {
                        kind: "match",
                        pairs: [
                          { left: "n-3", right: "b0" },
                          { left: "n-3", right: "b1" },
                        ],
                      },
                      xp: 15,
                      explanation:
                        "$p(-1)=1-4=-3$ and $p(1)=1-4=-3$. Even powers wipe out the sign, so both inputs land at the same height.",
                    },
                  },
                  {
                    body: {
                      kind: "interactive",
                      prompt: "How many times does $p(x)=x^4-4x^2$ cross the $x$-axis?",
                      figure: plot((x) => x ** 4 - 4 * x ** 2, -2.4, 2.4, -5, 6, 1, 2),
                      widget: { kind: "numeric" },
                    },
                    grader: {
                      answer: { kind: "numeric", value: 3, tolerance: 0 },
                      xp: 15,
                      explanation:
                        "Factor it: $x^2(x^2-4)=x^2(x-2)(x+2)$, so the roots are $-2$, $0$ and $2$.",
                    },
                  },
                ],
              },
              {
                title: "Growth Rates",
                kind: "lesson" as const,
                slides: [
                  {
                    body: {
                      kind: "prose",
                      heading: "Growth Rates",
                      text: "Two functions can both head to infinity and still be nothing alike. What matters is how fast.",
                    },
                  },
                  {
                    body: {
                      kind: "interactive",
                      prompt: "Order these by how fast they grow, slowest first.",
                      widget: {
                        kind: "order",
                        items: [
                          { id: "sq", label: "$x^2$" },
                          { id: "log", label: "$\\log x$" },
                          { id: "exp", label: "$2^x$" },
                          { id: "lin", label: "$x$" },
                          { id: "nlogn", label: "$x\\log x$" },
                        ],
                      },
                    },
                    grader: {
                      answer: {
                        kind: "order",
                        sequence: ["log", "lin", "nlogn", "sq", "exp"],
                      },
                      xp: 15,
                      explanation: "$\\log x < x < x\\log x < x^2 < 2^x$. Exponential beats every polynomial eventually.",
                    },
                  },
                  {
                    body: {
                      kind: "interactive",
                      prompt: "Drop each function into its family.",
                      widget: {
                        kind: "dragToSlot",
                        tokens: [
                          { id: "t1", label: "$3x+1$" },
                          { id: "t2", label: "$x^2-5$" },
                          { id: "t3", label: "$2^x$" },
                        ],
                        slots: [
                          { id: "s1", label: "Linear" },
                          { id: "s2", label: "Quadratic" },
                          { id: "s3", label: "Exponential" },
                        ],
                      },
                    },
                    grader: {
                      answer: {
                        kind: "match",
                        pairs: [
                          { left: "t1", right: "s1" },
                          { left: "t2", right: "s2" },
                          { left: "t3", right: "s3" },
                        ],
                      },
                      xp: 15,
                      explanation: "The highest power of $x$ names the family - unless $x$ is up in the exponent.",
                    },
                  },
                ],
              },
              {
                title: "Functions Quiz",
                kind: "quiz" as const,
                slides: [
                  {
                    body: {
                      kind: "interactive",
                      prompt: "$g(x)=\\frac{1}{x-2}$. Mark the $x$ that is NOT in the domain.",
                      widget: {
                        kind: "numberLine",
                        min: -2,
                        max: 6,
                        step: 0.5,
                        ticks: [
                          { at: -2, text: "-2" },
                          { at: 0, text: "0" },
                          { at: 2, text: "2" },
                          { at: 4, text: "4" },
                          { at: 6, text: "6" },
                        ],
                      },
                    },
                    grader: {
                      answer: { kind: "numeric", value: 2, tolerance: 0 },
                      xp: 15,
                      explanation: "At $x=2$ the denominator is zero, so $g$ is undefined there.",
                    },
                  },
                  {
                    body: {
                      kind: "interactive",
                      prompt: "Which function grows fastest for large x?",
                      widget: {
                        kind: "choice",
                        multi: false,
                        options: [
                          { id: "a", label: "$x^{100}$" },
                          { id: "b", label: "$1.1^x$" },
                          { id: "c", label: "$x\\log x$" },
                        ],
                      },
                    },
                    grader: {
                      answer: { kind: "choice", correct: ["b"] },
                      xp: 15,
                      explanation: "Any exponential with base above 1 eventually overtakes any polynomial, however large the power.",
                    },
                  },
                ],
              },
            ],
          },
          {
            title: "Limits & Continuity",
            lessons: [
              {
                title: "Approaching a Value",
                kind: "lesson" as const,
                slides: [
                  {
                    body: {
                      kind: "prose",
                      heading: "Approaching a Value",
                      text: "A limit asks where a function is heading, not where it lands. The function need not even be defined at the point.",
                    },
                  },
                  {
                    body: {
                      kind: "interactive",
                      prompt: "Evaluate $\\lim_{x\\to 3}\\frac{x^2-9}{x-3}$.",
                      widget: { kind: "numeric" },
                    },
                    grader: {
                      answer: { kind: "numeric", value: 6, tolerance: 0 },
                      xp: 15,
                      explanation: "Factor the top: $\\frac{(x-3)(x+3)}{x-3}=x+3$ for every $x$ except $3$, and $x+3$ heads to $6$.",
                    },
                  },
                  {
                    body: {
                      kind: "interactive",
                      prompt: "Mark the value that $\\frac{x^2-9}{x-3}$ approaches as $x\\to 3$.",
                      widget: {
                        kind: "numberLine",
                        min: 0,
                        max: 10,
                        step: 1,
                        ticks: [
                          { at: 0, text: "0" },
                          { at: 5, text: "5" },
                          { at: 10, text: "10" },
                        ],
                      },
                    },
                    grader: {
                      answer: { kind: "numeric", value: 6, tolerance: 0 },
                      xp: 15,
                      explanation: "Same limit as before - the hole sits at height $6$.",
                    },
                  },
                ],
              },
              {
                title: "One-Sided Limits",
                kind: "lesson" as const,
                slides: [
                  {
                    body: {
                      kind: "prose",
                      heading: "One-Sided Limits",
                      text: "Walk in from the left and from the right. If the two journeys disagree, the limit does not exist.",
                    },
                  },
                  {
                    body: {
                      kind: "interactive",
                      prompt: "This function is split into four intervals from $x=0$ to $x=4$. Tap the interval where it jumps.",
                      figure: plot((x) => (x < 2 ? 1 + 0.2 * x : 3 + 0.2 * x), 0, 4, 0, 4, 1, 1),
                      widget: {
                        kind: "hotspot",
                        viewBox: "0 0 400 56",
                        multi: false,
                        regions: strips(4),
                      },
                    },
                    grader: {
                      answer: { kind: "choice", correct: ["i2"] },
                      xp: 15,
                      explanation: "The value creeps upward across each interval except the third, where it leaps from about $1.4$ to $3.4$.",
                    },
                  },
                  {
                    body: {
                      kind: "interactive",
                      prompt: "If $\\lim_{x\\to a^-}f(x)=2$ and $\\lim_{x\\to a^+}f(x)=5$, what can you say?",
                      widget: {
                        kind: "choice",
                        multi: false,
                        options: [
                          { id: "a", label: "the limit is $3.5$" },
                          { id: "b", label: "the limit does not exist" },
                          { id: "c", label: "the limit is $5$" },
                        ],
                      },
                    },
                    grader: {
                      answer: { kind: "choice", correct: ["b"] },
                      xp: 15,
                      explanation: "A two-sided limit exists only when both sides agree. They don't, so it doesn't.",
                    },
                  },
                ],
              },
              {
                title: "Continuity",
                kind: "lesson" as const,
                slides: [
                  {
                    body: {
                      kind: "prose",
                      heading: "Continuity",
                      text: "A function is continuous at a point when the limit exists, the value exists, and the two agree. Break any one and you get a different kind of gap.",
                    },
                  },
                  {
                    body: {
                      kind: "interactive",
                      prompt: "Drop each function into what happens at $x=0$.",
                      widget: {
                        kind: "dragToSlot",
                        tokens: [
                          { id: "t1", label: "$x^2+1$" },
                          { id: "t2", label: "$\\frac{\\sin x}{x}$" },
                          { id: "t3", label: "$\\frac{1}{x}$" },
                        ],
                        slots: [
                          { id: "s1", label: "Continuous" },
                          { id: "s2", label: "Removable hole" },
                          { id: "s3", label: "Blows up" },
                        ],
                      },
                    },
                    grader: {
                      answer: {
                        kind: "match",
                        pairs: [
                          { left: "t1", right: "s1" },
                          { left: "t2", right: "s2" },
                          { left: "t3", right: "s3" },
                        ],
                      },
                      xp: 15,
                      explanation: "$\\frac{\\sin x}{x}$ is undefined at $0$ but heads to $1$, so the hole can be filled. $\\frac{1}{x}$ has no limit at all.",
                    },
                  },
                  {
                    body: {
                      kind: "interactive",
                      prompt: "What value would patch the hole in $\\frac{\\sin x}{x}$ at $x=0$?",
                      widget: { kind: "numeric" },
                    },
                    grader: {
                      answer: { kind: "numeric", value: 1, tolerance: 0 },
                      xp: 15,
                      explanation: "$\\lim_{x\\to 0}\\frac{\\sin x}{x}=1$.",
                    },
                  },
                ],
              },
              {
                title: "Limits Quiz",
                kind: "quiz" as const,
                slides: [
                  {
                    body: {
                      kind: "interactive",
                      prompt: "Evaluate $\\lim_{x\\to 5}\\frac{x^2-25}{x-5}$.",
                      widget: { kind: "numeric" },
                    },
                    grader: {
                      answer: { kind: "numeric", value: 10, tolerance: 0 },
                      xp: 15,
                      explanation: "Cancel to $x+5$, then substitute $5$.",
                    },
                  },
                  {
                    body: {
                      kind: "interactive",
                      prompt: "Pick every statement that must be true when $f$ is continuous at $a$.",
                      widget: {
                        kind: "choice",
                        multi: true,
                        options: [
                          { id: "a", label: "$f(a)$ is defined" },
                          { id: "b", label: "$\\lim_{x\\to a}f(x)$ exists" },
                          { id: "c", label: "$f$ is increasing at $a$" },
                        ],
                      },
                    },
                    grader: {
                      answer: { kind: "choice", correct: ["a", "b"] },
                      xp: 15,
                      explanation: "Continuity says nothing about direction - a continuous function can fall, rise, or sit flat.",
                    },
                  },
                ],
              },
            ],
          },
          {
            title: "Derivatives",
            lessons: [
              {
                title: "Rate of Change",
                kind: "lesson" as const,
                slides: [
                  {
                    body: {
                      kind: "prose",
                      heading: "Rate of Change",
                      text: "The derivative is the slope of the tangent - how hard the function is climbing at one exact instant.",
                    },
                  },
                  {
                    body: {
                      kind: "interactive",
                      prompt: "Write $f'(x)$ for $f(x)=x^2$. Any equivalent form counts.",
                      widget: { kind: "mathInput", placeholder: "in terms of x" },
                    },
                    grader: {
                      answer: {
                        kind: "predicate",
                        test: { kind: "exprEquals", expr: "2x", vars: ["x"], tolerance: 0 },
                      },
                      xp: 15,
                      explanation:
                        "The power rule gives $2x$. We check your expression against ours by evaluating both at many values of $x$, so $x+x$ or $2\\cdot x$ are just as correct.",
                    },
                  },
                  {
                    body: {
                      kind: "interactive",
                      prompt: "$f(x)=x^2$. What is $f'(3)$?",
                      widget: { kind: "numeric" },
                    },
                    grader: {
                      answer: { kind: "numeric", value: 6, tolerance: 0 },
                      xp: 15,
                      explanation: "$f'(x)=2x$, so $f'(3)=6$.",
                    },
                  },
                  {
                    body: {
                      kind: "interactive",
                      prompt: "$f(x)=x^2-6x+5$. Mark the $x$ where the tangent is flat.",
                      widget: {
                        kind: "numberLine",
                        min: 0,
                        max: 6,
                        step: 0.5,
                        ticks: [
                          { at: 0, text: "0" },
                          { at: 2, text: "2" },
                          { at: 4, text: "4" },
                          { at: 6, text: "6" },
                        ],
                      },
                    },
                    grader: {
                      answer: { kind: "numeric", value: 3, tolerance: 0 },
                      xp: 15,
                      explanation: "$f'(x)=2x-6$, which is zero at $x=3$ - the bottom of the parabola.",
                    },
                  },
                ],
              },
              {
                title: "Derivative Rules",
                kind: "lesson" as const,
                slides: [
                  {
                    body: {
                      kind: "prose",
                      heading: "Derivative Rules",
                      text: "A handful of patterns cover almost everything you'll differentiate by hand.",
                    },
                  },
                  {
                    body: {
                      kind: "interactive",
                      prompt: "Drop each derivative next to the function it came from.",
                      widget: {
                        kind: "dragToSlot",
                        tokens: [
                          { id: "t1", label: "$2x$" },
                          { id: "t2", label: "$\\cos x$" },
                          { id: "t3", label: "$\\frac{1}{x}$" },
                          { id: "t4", label: "$e^x$" },
                        ],
                        slots: [
                          { id: "s1", label: "$\\frac{d}{dx}x^2$" },
                          { id: "s2", label: "$\\frac{d}{dx}\\sin x$" },
                          { id: "s3", label: "$\\frac{d}{dx}\\ln x$" },
                          { id: "s4", label: "$\\frac{d}{dx}e^x$" },
                        ],
                      },
                    },
                    grader: {
                      answer: {
                        kind: "match",
                        pairs: [
                          { left: "t1", right: "s1" },
                          { left: "t2", right: "s2" },
                          { left: "t3", right: "s3" },
                          { left: "t4", right: "s4" },
                        ],
                      },
                      xp: 15,
                      explanation: "$e^x$ is the one function that is its own derivative.",
                    },
                  },
                  {
                    body: {
                      kind: "interactive",
                      prompt: "Differentiate $f(x)=x^3+2x$.",
                      widget: { kind: "mathInput", placeholder: "in terms of x" },
                    },
                    grader: {
                      answer: {
                        kind: "predicate",
                        test: { kind: "exprEquals", expr: "3x^2+2", vars: ["x"], tolerance: 0 },
                      },
                      xp: 15,
                      explanation: "Differentiate term by term: $3x^2$ from $x^3$, and $2$ from $2x$.",
                    },
                  },
                  {
                    body: {
                      kind: "interactive",
                      prompt: "Order the steps for differentiating $(3x+1)^5$.",
                      widget: {
                        kind: "order",
                        items: [
                          { id: "a", label: "spot the outer power and inner $3x+1$" },
                          { id: "b", label: "bring down the $5$, drop the power to $4$" },
                          { id: "c", label: "multiply by the inner derivative, $3$" },
                          { id: "d", label: "write $15(3x+1)^4$" },
                        ],
                      },
                    },
                    grader: {
                      answer: { kind: "order", sequence: ["a", "b", "c", "d"] },
                      xp: 15,
                      explanation: "Chain rule: differentiate the outside, then multiply by the derivative of the inside.",
                    },
                  },
                ],
              },
              {
                title: "Curve Sketching",
                kind: "lesson" as const,
                slides: [
                  {
                    body: {
                      kind: "prose",
                      heading: "Curve Sketching",
                      text: "The sign of $f'$ tells you which way the curve leans. The sign of $f''$ tells you how it bends.",
                    },
                  },
                  {
                    body: {
                      kind: "interactive",
                      prompt: "$f(x)=9-(x-3)^2$, split into six intervals from $x=0$ to $x=6$. Tap every interval where $f$ is increasing.",
                      figure: plot((x) => 9 - (x - 3) ** 2, 0, 6, 0, 10, 1, 2),
                      widget: {
                        kind: "hotspot",
                        viewBox: "0 0 400 56",
                        multi: true,
                        regions: strips(6),
                      },
                    },
                    grader: {
                      answer: { kind: "choice", correct: ["i0", "i1", "i2"] },
                      xp: 15,
                      explanation: "$f'(x)=-2(x-3)$ is positive until $x=3$, so $f$ climbs across the first three intervals and falls after.",
                    },
                  },
                  {
                    body: {
                      kind: "interactive",
                      prompt: "If $f''(x)>0$ on an interval, the curve there is...",
                      widget: {
                        kind: "choice",
                        multi: false,
                        options: [
                          { id: "a", label: "concave up" },
                          { id: "b", label: "concave down" },
                          { id: "c", label: "a straight line" },
                        ],
                      },
                    },
                    grader: {
                      answer: { kind: "choice", correct: ["a"] },
                      xp: 15,
                      explanation: "A positive second derivative means the slope is still rising, so the curve cups upward.",
                    },
                  },
                ],
              },
              {
                title: "Area Under a Curve",
                kind: "lesson" as const,
                slides: [
                  {
                    body: {
                      kind: "prose",
                      heading: "Area Under a Curve",
                      text: "A definite integral measures area. How you chop that area up is your business - the total is what counts.",
                    },
                  },
                  {
                    body: {
                      kind: "interactive",
                      prompt: "This $4\\times 4$ grid covers a 4-by-4 region, so each cell is $1$ square unit. $\\int_0^2 x\\,dx=2$. Shade any cells totalling that area.",
                      widget: { kind: "partition", cells: grid(4, 4) },
                    },
                    grader: {
                      answer: { kind: "partition", targetArea: 2 / 16, tolerance: 0.001 },
                      xp: 15,
                      explanation: "Two cells, wherever you put them. The integral fixes the total area, not the shape you use to cover it.",
                    },
                  },
                  {
                    body: {
                      kind: "interactive",
                      prompt: "Evaluate $\\int_0^3 2x\\,dx$.",
                      widget: { kind: "mathInput", placeholder: "a number", keys: ["(", ")", "/", "^"] },
                    },
                    grader: {
                      answer: {
                        kind: "predicate",
                        test: { kind: "exprEquals", expr: "9", vars: [], tolerance: 0 },
                      },
                      xp: 15,
                      explanation: "The antiderivative is $x^2$, so you get $9-0=9$.",
                    },
                  },
                ],
              },
              {
                title: "Derivatives Quiz",
                kind: "quiz" as const,
                slides: [
                  {
                    body: {
                      kind: "interactive",
                      prompt: "$f(x)=x^3$. What is $f'(2)$?",
                      widget: { kind: "numeric" },
                    },
                    grader: {
                      answer: { kind: "numeric", value: 12, tolerance: 0 },
                      xp: 15,
                      explanation: "$f'(x)=3x^2$, so $f'(2)=12$.",
                    },
                  },
                  {
                    body: {
                      kind: "interactive",
                      prompt: "Drop each function beside its derivative.",
                      widget: {
                        kind: "dragToSlot",
                        tokens: [
                          { id: "t1", label: "$\\cos x$" },
                          { id: "t2", label: "$3x^2$" },
                        ],
                        slots: [
                          { id: "s1", label: "came from $\\sin x$" },
                          { id: "s2", label: "came from $x^3$" },
                        ],
                      },
                    },
                    grader: {
                      answer: {
                        kind: "match",
                        pairs: [
                          { left: "t1", right: "s1" },
                          { left: "t2", right: "s2" },
                        ],
                      },
                      xp: 15,
                      explanation: "Power rule drops $x^3$ to $3x^2$, and $\\sin$ differentiates to $\\cos$.",
                    },
                  },
                ],
              },
            ],
          },
        ],
      },
      {
        title: "Variables & Expressions",
        description: "What a variable actually stands for, and how to simplify what you write.",
        levels: [
          {
            title: "Meet the Variable",
            lessons: [
              { title: "What Is a Variable", kind: "lesson" as const },
              { title: "Writing Expressions from Words", kind: "lesson" as const },
              { title: "Evaluating Expressions", kind: "lesson" as const },
              { title: "Variables Quiz", kind: "quiz" as const },
            ],
          },
          {
            title: "Simplifying",
            lessons: [
              { title: "Combining Like Terms", kind: "lesson" as const },
              { title: "The Distributive Property", kind: "lesson" as const },
              { title: "Simplifying Expressions", kind: "lesson" as const },
              { title: "Simplifying Quiz", kind: "quiz" as const },
            ],
          },
        ],
      },
      {
        title: "Linear Equations",
        description: "Isolating x, one step at a time.",
        isNew: true,
        levels: [
          {
            title: "Solving Basics",
            lessons: [
              { title: "Solving One-Step Equations", kind: "lesson" as const },
              { title: "Solving Two-Step Equations", kind: "lesson" as const },
              { title: "Checking Your Answers", kind: "lesson" as const },
              { title: "Solving Basics Quiz", kind: "quiz" as const },
            ],
          },
          {
            title: "Beyond the Basics",
            lessons: [
              { title: "Equations with Variables on Both Sides", kind: "lesson" as const },
              { title: "Literal Equations", kind: "lesson" as const },
              { title: "Word Problems with Equations", kind: "lesson" as const },
              { title: "Advanced Equations Quiz", kind: "quiz" as const },
            ],
          },
        ],
      },
      {
        title: "Coordinate Geometry",
        description: "Plot points, lines, and shapes on the coordinate plane.",
        levels: [
          {
            title: "The Coordinate Plane",
            lessons: [
              { title: "The Coordinate Plane", kind: "lesson" as const },
              { title: "Plotting Points", kind: "lesson" as const },
              { title: "Distance Between Points", kind: "lesson" as const },
              { title: "Coordinate Basics Quiz", kind: "quiz" as const },
            ],
          },
          {
            title: "Lines",
            lessons: [
              { title: "Slope of a Line", kind: "lesson" as const },
              { title: "Equation of a Line", kind: "lesson" as const },
              { title: "Graphing Linear Equations", kind: "lesson" as const },
              { title: "Lines Quiz", kind: "quiz" as const },
            ],
          },
        ],
      },
      {
        title: "Exponents and Radicals",
        description: "Powers, roots, and the rules that connect them.",
        levels: [
          {
            title: "Exponent Rules",
            lessons: [
              { title: "What Is an Exponent", kind: "lesson" as const },
              { title: "Product & Quotient Rules", kind: "lesson" as const },
              { title: "Power of a Power", kind: "lesson" as const },
              { title: "Exponent Rules Quiz", kind: "quiz" as const },
            ],
          },
          {
            title: "Radicals",
            lessons: [
              { title: "Square Roots", kind: "lesson" as const },
              { title: "Simplifying Radicals", kind: "lesson" as const },
              { title: "Operations with Radicals", kind: "lesson" as const },
              { title: "Radicals Quiz", kind: "quiz" as const },
            ],
          },
        ],
      },
    ],
  },
  {
    title: "Programming with Python",
    description: "Write real Python - variables, control flow, functions, and your first modules.",
    category: "Computer Science",
    level: "Intermediate" as const,
    tint: "#a9c8e8",
    icon: "code",
    courses: [
      {
        title: "Python Basics",
        description: "Variables, types, and the control flow that drives every program.",
        levels: [
          {
            title: "Getting Started",
            lessons: [
              { title: "Variables & Types", kind: "lesson" as const },
              { title: "Strings & Formatting", kind: "lesson" as const },
              { title: "Lists & Tuples", kind: "lesson" as const },
              { title: "Dictionaries & Sets", kind: "lesson" as const },
              { title: "Python Basics Quiz", kind: "quiz" as const },
            ],
          },
          {
            title: "Control Flow",
            lessons: [
              { title: "Conditionals", kind: "lesson" as const },
              { title: "For Loops", kind: "lesson" as const },
              { title: "While Loops", kind: "lesson" as const },
              { title: "Control Flow Quiz", kind: "quiz" as const },
            ],
          },
        ],
      },
      {
        title: "Functions & Modules",
        description: "Package logic into reusable functions and borrow code from modules.",
        levels: [
          {
            title: "Writing Functions",
            lessons: [
              { title: "Defining Functions", kind: "lesson" as const },
              { title: "Parameters & Returns", kind: "lesson" as const },
              { title: "Lambda Functions", kind: "lesson" as const },
              { title: "Functions Quiz", kind: "quiz" as const },
            ],
          },
          {
            title: "Modules & Packages",
            lessons: [
              { title: "Importing Modules", kind: "lesson" as const },
              { title: "Building Your Own Module", kind: "lesson" as const },
              { title: "Popular Standard Library Modules", kind: "lesson" as const },
              { title: "Modules Quiz", kind: "quiz" as const },
            ],
          },
        ],
      },
    ],
  },
  {
    title: "How Circuits Actually Work",
    description: "Voltage, current, and resistance - the three ideas behind every circuit.",
    category: "Physics",
    level: "Beginner" as const,
    tint: "#b9bde0",
    icon: "physics",
    courses: [
      {
        title: "Current & Voltage",
        description: "The push and the flow - what's actually moving through a wire.",
        levels: [
          {
            title: "The Basics",
            lessons: [
              { title: "What Is Current", kind: "lesson" as const },
              { title: "What Is Voltage", kind: "lesson" as const },
              { title: "What Is Resistance", kind: "lesson" as const },
              { title: "Current & Voltage Quiz", kind: "quiz" as const },
            ],
          },
          {
            title: "Ohm's Law",
            lessons: [
              { title: "Ohm's Law", kind: "lesson" as const },
              { title: "Calculating with Ohm's Law", kind: "lesson" as const },
              { title: "Power in Circuits", kind: "lesson" as const },
              { title: "Ohm's Law Quiz", kind: "quiz" as const },
            ],
          },
        ],
      },
      {
        title: "Series & Parallel Circuits",
        description: "Two ways to wire components, and why it changes everything.",
        levels: [
          {
            title: "Series Circuits",
            lessons: [
              { title: "Series Circuits", kind: "lesson" as const },
              { title: "Voltage Drop in Series", kind: "lesson" as const },
              { title: "Current in Series", kind: "lesson" as const },
              { title: "Series Circuits Quiz", kind: "quiz" as const },
            ],
          },
          {
            title: "Parallel Circuits",
            lessons: [
              { title: "Parallel Circuits", kind: "lesson" as const },
              { title: "Voltage & Current in Parallel", kind: "lesson" as const },
              { title: "Series vs Parallel Comparison", kind: "lesson" as const },
              { title: "Parallel Circuits Quiz", kind: "quiz" as const },
            ],
          },
        ],
      },
    ],
  },
  {
    title: "Chemical Bonds, Visualized",
    description: "See why atoms bond the way they do, from ionic to covalent.",
    category: "Chemistry",
    level: "Beginner" as const,
    tint: "#9fc3a8",
    icon: "chemistry",
    courses: [
      {
        title: "Ionic Bonds",
        description: "When atoms trade electrons instead of sharing them.",
        levels: [
          {
            title: "Electron Transfer",
            lessons: [
              { title: "Electron Transfer", kind: "lesson" as const },
              { title: "Ions & Ionization Energy", kind: "lesson" as const },
              { title: "Building an Ionic Bond", kind: "lesson" as const },
              { title: "Ionic Bonds Quiz", kind: "quiz" as const },
            ],
          },
          {
            title: "Ionic Compounds",
            lessons: [
              { title: "Crystal Lattices", kind: "lesson" as const },
              { title: "Properties of Ionic Compounds", kind: "lesson" as const },
              { title: "Naming Ionic Compounds", kind: "lesson" as const },
              { title: "Ionic Compounds Quiz", kind: "quiz" as const },
            ],
          },
        ],
      },
      {
        title: "Covalent Bonds",
        description: "Sharing electrons, and the shapes that come out of it.",
        levels: [
          {
            title: "Sharing Electrons",
            lessons: [
              { title: "Sharing Electrons", kind: "lesson" as const },
              { title: "Single, Double & Triple Bonds", kind: "lesson" as const },
              { title: "Electronegativity & Polarity", kind: "lesson" as const },
              { title: "Covalent Bonds Quiz", kind: "quiz" as const },
            ],
          },
          {
            title: "Molecular Geometry",
            lessons: [
              { title: "VSEPR Theory", kind: "lesson" as const },
              { title: "Molecule Shapes", kind: "lesson" as const },
              { title: "Polar vs Nonpolar Molecules", kind: "lesson" as const },
              { title: "Molecular Geometry Quiz", kind: "quiz" as const },
            ],
          },
        ],
      },
    ],
  },
  {
    title: "Biology: Inside the Cell",
    description: "Tour the parts of a cell and what each one is actually doing.",
    category: "Biology",
    level: "Beginner" as const,
    tint: "#b8dcc8",
    icon: "biology",
    courses: [
      {
        title: "Cell Structures",
        description: "The organelles, and the jobs they're each responsible for.",
        levels: [
          {
            title: "The Cell",
            lessons: [
              { title: "The Nucleus", kind: "lesson" as const },
              { title: "Mitochondria", kind: "lesson" as const },
              { title: "Ribosomes & ER", kind: "lesson" as const },
              { title: "Cell Basics Quiz", kind: "quiz" as const },
            ],
          },
          {
            title: "More Organelles",
            lessons: [
              { title: "The Golgi Apparatus", kind: "lesson" as const },
              { title: "Lysosomes & Vacuoles", kind: "lesson" as const },
              { title: "The Cell Membrane", kind: "lesson" as const },
              { title: "Organelles Quiz", kind: "quiz" as const },
            ],
          },
        ],
      },
    ],
  },
  {
    title: "Bridges, Forces & Structures",
    description: "The physics that keeps a bridge standing under real-world loads.",
    category: "Engineering",
    level: "Intermediate" as const,
    tint: "#e8c9a9",
    icon: "engineering",
    courses: [
      {
        title: "Load & Tension",
        description: "Where the weight actually goes once it's on the structure.",
        levels: [
          {
            title: "Forces in Structures",
            lessons: [
              { title: "Compression vs Tension", kind: "lesson" as const },
              { title: "Load Paths", kind: "lesson" as const },
              { title: "Types of Loads", kind: "lesson" as const },
              { title: "Forces Quiz", kind: "quiz" as const },
            ],
          },
          {
            title: "Materials Matter",
            lessons: [
              { title: "Material Properties", kind: "lesson" as const },
              { title: "Stress & Strain", kind: "lesson" as const },
              { title: "Factor of Safety", kind: "lesson" as const },
              { title: "Materials Quiz", kind: "quiz" as const },
            ],
          },
        ],
      },
    ],
  },
  {
    title: "The Night Sky, Decoded",
    description: "Learn to read the sky - stars, planets, and how astronomers measure it all.",
    category: "Astronomy",
    level: "Beginner" as const,
    tint: "#8fa3d9",
    icon: "astronomy",
    courses: [
      {
        title: "Stars & Constellations",
        description: "How ancient patterns in the sky still help us navigate it today.",
        levels: [
          {
            title: "Finding Your Way",
            lessons: [
              { title: "Finding Constellations", kind: "lesson" as const },
              { title: "The North Star", kind: "lesson" as const },
              { title: "Seasonal Constellations", kind: "lesson" as const },
              { title: "Constellations Quiz", kind: "quiz" as const },
            ],
          },
          {
            title: "Understanding Stars",
            lessons: [
              { title: "Star Brightness", kind: "lesson" as const },
              { title: "Star Colors & Temperature", kind: "lesson" as const },
              { title: "Star Life Cycles", kind: "lesson" as const },
              { title: "Stars Quiz", kind: "quiz" as const },
            ],
          },
        ],
      },
    ],
  },
];

async function insertSlides(
  ctx: MutationCtx,
  lessonId: Id<"learningLessons">,
  slides: SeedSlide[],
) {
  for (let i = 0; i < slides.length; i++) {
    await ctx.db.insert("learningSlides", {
      lessonId,
      order: i,
      body: slides[i].body,
      grader: slides[i].grader,
      source: "curated",
    });
  }
}

export const run = internalMutation({
  args: {},
  handler: async (ctx) => {
    for (const table of ["learningAttempts", "learningSlides", "learningProgress", "learningLessons", "learningLevels", "learningCourses", "learningPaths"] as const) {
      const rows = await ctx.db.query(table).collect();
      for (const row of rows) await ctx.db.delete(row._id);
    }

    for (let pi = 0; pi < catalogue.length; pi++) {
      const path = catalogue[pi];
      const pathId = await ctx.db.insert("learningPaths", {
        title: path.title,
        description: path.description,
        category: path.category,
        level: path.level,
        tint: path.tint,
        icon: path.icon,
        order: pi,
      });

      for (let ci = 0; ci < path.courses.length; ci++) {
        const course = path.courses[ci];
        const courseId = await ctx.db.insert("learningCourses", {
          pathId,
          title: course.title,
          slug: slugify(course.title),
          description: course.description,
          isNew: course.isNew,
          order: ci,
        });

        for (let li = 0; li < course.levels.length; li++) {
          const level = course.levels[li];
          const levelId = await ctx.db.insert("learningLevels", {
            courseId,
            title: level.title,
            order: li,
          });

          for (let lesIdx = 0; lesIdx < level.lessons.length; lesIdx++) {
            const lesson = level.lessons[lesIdx];
            const lessonId = await ctx.db.insert("learningLessons", {
              courseId,
              levelId,
              title: lesson.title,
              kind: lesson.kind,
              order: lesIdx,
            });
            await insertSlides(ctx, lessonId, lesson.slides ?? placeholderSlides(lesson.title));
          }

          const reviewId = await ctx.db.insert("learningLessons", {
            courseId,
            levelId,
            title: "Level Review",
            kind: "review",
            order: level.lessons.length,
          });
          await insertSlides(ctx, reviewId, placeholderSlides(`${level.title} Review`));
        }
      }
    }
  },
});
