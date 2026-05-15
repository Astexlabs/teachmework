import type { LearnerProfileForUi } from "#/lib/learner/recommendations";

export type TutorMode = "plan" | "quiz" | "explain" | "search";

export type TutorReplyInput = {
  mode: TutorMode;
  message: string;
  profile: LearnerProfileForUi | null;
};

export type TutorReply = {
  title: string;
  body: string;
  chips: string[];
  note?: string;
  cta?: {
    href: string;
    label: string;
  };
};

export function buildTutorReply(input: TutorReplyInput): TutorReply {
  if (!input.profile) {
    return {
      title: "Let's set your study path",
      body: "I can coach better once I know your level, subjects, and target exam.",
      chips: ["Level", "Subjects", "Goal"],
      cta: {
        href: "/dashboard/profile",
        label: "Set level and subjects",
      },
    };
  }

  const exam = input.profile.targetExams[0];
  const subject = input.profile.subjects[0] || "your subject";
  const weak = input.profile.weakTopics[0];

  if (input.mode === "search") {
    return {
      title: "Search-backed answer",
      body: `This looks like a current or official question. I should check trusted sources before answering with confidence for ${exam || subject}.`,
      chips: [exam || "Current update", subject],
      note: "Use web search fallback for current or official updates.",
    };
  }

  if (input.mode === "quiz") {
    return {
      title: `Quick ${weak?.topic.toLowerCase() || subject.toLowerCase()} check`,
      body: `Try three short questions, then review the step you missed before moving to a timed set.`,
      chips: [exam || input.profile.stage.toUpperCase(), subject, weak?.topic || "Practice"],
    };
  }

  if (input.mode === "explain") {
    return {
      title: `Simple ${subject.toLowerCase()} breakdown`,
      body: `I would explain the idea in plain steps, show one worked example, then ask you to solve one similar question on your own.`,
      chips: [subject, weak?.topic || "Worked example"],
    };
  }

  return {
    title: "Your next best study move",
    body: `For ${exam || input.profile.stage}, start with a short ${subject.toLowerCase()} session, review one weak spot, then finish with a timed check.`,
    chips: [exam || input.profile.stage, subject, weak?.topic || "Timed check"],
  };
}
