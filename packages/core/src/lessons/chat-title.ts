const MAX = 48;

/**
 * Names a chat from its opening line, for the recents list. Cut on a word so
 * it reads as a shortened sentence rather than a string that ran out.
 */
export function chatTitle(message: string) {
  const clean = message.replace(/\s+/g, " ").trim();
  if (!clean) return "New chat";
  if (clean.length <= MAX) return clean;

  const cut = clean.slice(0, MAX);
  const space = cut.lastIndexOf(" ");
  // only honour the word break if it leaves most of the line intact
  const kept = space > MAX * 0.6 ? cut.slice(0, space) : cut;
  return `${kept.replace(/[,.;:!?-]+$/, "")}…`;
}
