/**
 * Whatever went wrong, said in words. The raw thing still goes to the
 * generation row for us - this is only what the learner is allowed to see, and
 * they should never meet a stack trace, a schema dump, or the word "JSON".
 */
export function saidPlainly(err: unknown): string {
  const raw = err instanceof Error ? `${err.name}: ${err.message}` : String(err);
  const s = raw.toLowerCase();

  if (/rate.?limit|429|quota|too many requests/.test(s)) {
    return "the model is busy right now - give it a minute and try again";
  }
  if (/timeout|timed out|etimedout|aborted/.test(s)) {
    return "that one took too long - try asking for something smaller";
  }
  if (/api key|unauthor|forbidden|401|403/.test(s)) {
    return "we couldn't reach the model just now - this one's on us";
  }
  if (/no object generated|did not match schema|could not parse|validation/.test(s)) {
    return "the lesson came back misshapen - try asking a different way";
  }
  if (/fetch failed|network|econnreset|socket|dns/.test(s)) {
    return "the connection dropped on the way - try again";
  }
  if (/content|safety|refus/.test(s)) {
    return "it wouldn't write that one - try a different topic";
  }
  return "couldn't build that one - try asking a different way";
}

// A message we wrote is safe to pass along; anything else gets sanitised.
// Keeps "say what you'd like to learn" from being rewritten into noise.
const OURS = [
  "not signed in",
  "say what you'd like to learn",
  "that's your lot for today - come back tomorrow",
];

export function isOurs(message: string) {
  return OURS.includes(message);
}
