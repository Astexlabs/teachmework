export type LearnerStage = "k6" | "secondary" | "college" | "skills";

export type LearnerWeakTopic = {
  subject: string;
  topic: string;
};

export type LearnerProfileForUi = {
  displayName: string;
  stage: LearnerStage;
  targetExams: string[];
  subjects: string[];
  weakTopics: LearnerWeakTopic[];
};

export type LearnerRecommendationsInput = {
  profile: LearnerProfileForUi | null;
  totalDone: number;
};

export type LearnerRecommendations = {
  heroTitle: string;
  heroBody: string;
  nextAction: {
    href: string;
    label: string;
    reason: string;
  };
  tournament: {
    label: string;
    detail: string;
  };
  cohort: {
    label: string;
    detail: string;
  };
};

export function buildLearnerRecommendations(
  input: LearnerRecommendationsInput,
): LearnerRecommendations {
  if (!input.profile) {
    return {
      heroTitle: "Build your study plan",
      heroBody: "Choose your level, subjects, and goals so the app can guide what to do next.",
      nextAction: {
        href: "/dashboard/profile",
        label: "Set level and subjects",
        reason: "Your dashboard gets better once we know what you are preparing for.",
      },
      tournament: {
        label: "Unlock weekly ladders",
        detail: "Set your exam track first to join the right competition.",
      },
      cohort: {
        label: "Find your study circle",
        detail: "Your level and subjects decide the classmates and topics we nudge you toward.",
      },
    };
  }

  const exam = input.profile.targetExams[0];
  const weak = input.profile.weakTopics[0];
  const mainSubjects = input.profile.subjects
    .slice(0, 2)
    .map((subject) => (subject === "Mathematics" ? "Math" : subject))
    .join(" + ");
  const name = input.profile.displayName.trim() || "Learner";

  if (weak) {
    return {
      heroTitle: `${name}, keep your prep moving`,
      heroBody: `You have momentum already. A short focused round on ${weak.topic} will tighten your next result.`,
      nextAction: {
        href: "/dashboard/tests",
        label: `Practice ${weak.topic}`,
        reason: `${weak.subject} is your clearest improvement lane right now.`,
      },
      tournament: {
        label: `Join this week's ${exam || "study"} ladder`,
        detail: "Timed rounds and rank movement make it easier to stay consistent.",
      },
      cohort: {
        label: `${mainSubjects || weak.subject} sprint group`,
        detail: "You will see learners working through similar topics and pace.",
      },
    };
  }

  return {
    heroTitle: `${name}, stay consistent`,
    heroBody: input.totalDone
      ? "Your recent progress is steady. Keep the rhythm going with another focused session."
      : "Start with one calm session today and let the app build your next steps from there.",
    nextAction: {
      href: "/dashboard",
      label: "Continue your study library",
      reason: "The next best move is to keep building familiarity before harder mocks.",
    },
    tournament: {
      label: `Step into the ${exam || "weekly"} ladder`,
      detail: "Competition works better once you have a little rhythm.",
    },
    cohort: {
      label: `${mainSubjects || "Focused study"} group`,
      detail: "We will nudge you toward classmates with similar subject goals.",
    },
  };
}
