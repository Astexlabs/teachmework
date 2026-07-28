/** Marks out of the paper, and the XP that earns. */
export function scorePaper(marks: boolean[]) {
  const total = marks.length;
  const right = marks.filter(Boolean).length;
  // out of 100 so a 7-question paper and a 12-question one are comparable
  const percent = total === 0 ? 0 : Math.round((right / total) * 100);
  return { right, total, percent, xp: right * 5 };
}

/** What to say about a score, without being unkind about a low one. */
export function verdictFor(percent: number) {
  if (percent === 100) return "Every one";
  if (percent >= 80) return "Strong";
  if (percent >= 60) return "Solid";
  if (percent >= 40) return "Getting there";
  return "Worth another look";
}
