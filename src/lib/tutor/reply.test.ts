import { describe, expect, it } from "vitest";

import { buildTutorReply } from "./reply";

describe("buildTutorReply", () => {
  it("uses learner context to create a quiz reply", () => {
    expect(
      buildTutorReply({
        mode: "quiz",
        message: "Quiz me on algebra",
        profile: {
          displayName: "Ada",
          stage: "secondary",
          targetExams: ["JAMB"],
          subjects: ["Mathematics", "Physics"],
          weakTopics: [{ subject: "Mathematics", topic: "Algebra" }],
        },
      }),
    ).toMatchObject({
      title: "Quick algebra check",
      chips: ["JAMB", "Mathematics", "Algebra"],
    });
  });

  it("asks learners without a profile to set one up", () => {
    expect(
      buildTutorReply({
        mode: "plan",
        message: "Help me prepare",
        profile: null,
      }),
    ).toMatchObject({
      title: "Let's set your study path",
      cta: {
        href: "/dashboard/profile",
        label: "Set level and subjects",
      },
    });
  });

  it("switches to search guidance for broad current questions", () => {
    expect(
      buildTutorReply({
        mode: "search",
        message: "What changed in WAEC this year?",
        profile: {
          displayName: "Mina",
          stage: "secondary",
          targetExams: ["WAEC"],
          subjects: ["English"],
          weakTopics: [],
        },
      }),
    ).toMatchObject({
      title: "Search-backed answer",
      note: "Use web search fallback for current or official updates.",
    });
  });
});
