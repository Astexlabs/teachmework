"use client";

import katex from "katex";

// Splits on $...$ and typesets the inside. Some of this is model-written now, so
// it isn't all ours: the plain segments go through react and get escaped, and
// katex's default trust:false blocks \href and friends inside the maths.
export function MathText({
  children,
  className,
}: {
  children: string;
  className?: string;
}) {
  const parts = children.split(/(\$[^$]+\$)/g).filter(Boolean);

  return (
    <span className={className}>
      {parts.map((part, i) => {
        if (!part.startsWith("$") || !part.endsWith("$")) {
          return <span key={i}>{part}</span>;
        }
        const html = katex.renderToString(part.slice(1, -1), {
          throwOnError: false,
          displayMode: false,
        });
        return <span key={i} dangerouslySetInnerHTML={{ __html: html }} />;
      })}
    </span>
  );
}
