"use client";

import katex from "katex";

import { stripMarkdown } from "@teachmework/core/lessons/rich-text";

// Takes both inline conventions, because a model writing latex reaches for
// either. Some of this is model-written now, so it isn't all ours: the plain
// segments go through react and get escaped, and katex's default trust:false
// blocks \href and friends inside the maths.
const INLINE = /(\$[^$\n]+\$|\\\([^\n]+?\\\))/g;

const texOf = (part: string) => {
  if (part.startsWith("$") && part.endsWith("$")) return part.slice(1, -1);
  if (part.startsWith("\\(") && part.endsWith("\\)")) return part.slice(2, -2);
  return null;
};

export function MathText({
  children,
  className,
}: {
  children: string;
  className?: string;
}) {
  const parts = children.split(INLINE).filter(Boolean);

  return (
    <span className={className}>
      {parts.map((part, i) => {
        const tex = texOf(part);
        if (tex === null) return <span key={i}>{stripMarkdown(part)}</span>;

        const html = katex.renderToString(tex, {
          throwOnError: false,
          displayMode: false,
        });
        return <span key={i} dangerouslySetInnerHTML={{ __html: html }} />;
      })}
    </span>
  );
}
