import { describe, expect, it } from "vitest";

import { buildLearnerRecommendations } from "./recommendations";

describe("buildLearnerRecommendations", () => {
  it("nudges new learners into onboarding first", () => {
    expect(
      buildLearnerRecommendations({
        profile: null,
        totalDone: 0,
      }),
    ).toMatchObject({
      heroTitle: "Build your study plan",
      nextAction: {
        href: "/dashboard/profile",
        label: "Set level and subjects",
      },
    });
  });

  it("prioritizes weak topics for secondary exam learners", () => {
    expect(
      buildLearnerRecommendations({
        profile: {
          stage: "secondary",
          displayName: "Ada",
          targetExams: ["JAMB"],
          subjects: ["Mathematics", "Physics"],
          weakTopics: [
            { subject: "Mathematics", topic: "Algebra" },
            { subject: "Physics", topic: "Motion" },
          ],
        },
        totalDone: 7,
      }),
    ).toMatchObject({
      heroTitle: "Ada, keep your prep moving",
      nextAction: {
        href: "/dashboard/tests",
        label: "Practice Algebra",
      },
      tournament: {
        label: "Join this week's JAMB ladder",
      },
      cohort: {
        label: "Math + Physics sprint group",
      },
    });
  });

  it("falls back to course library when no weak topic exists", () => {
    expect(
      buildLearnerRecommendations({
        profile: {
          stage: "skills",
          displayName: "Tobi",
          targetExams: [],
          subjects: ["Programming"],
          weakTopics: [],
        },
        totalDone: 2,
      }),
    ).toMatchObject({
      nextAction: {
        href: "/dashboard",
        label: "Continue your study library",
      },
    });
  });
});
