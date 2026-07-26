"use client";

import katex from "katex";

// Splits on $...$ and typesets the inside. Content is platform-authored, never
// learner input, so the rendered html is ours - and katex's default trust:false
// blocks \href and friends regardless.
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
