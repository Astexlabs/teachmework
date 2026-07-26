"use client";

import katex from "katex";

/**
 * An equation given its own line - big, unboxed, and free to scroll sideways if
 * it's long. Same trust story as MathText: katex's default trust:false blocks
 * \href and friends, and nothing here is raw html from the model.
 */
export function MathBlock({ tex }: { tex: string }) {
  const html = katex.renderToString(tex, {
    throwOnError: false,
    displayMode: true,
  });

  return (
    <div
      className="w-full overflow-x-auto py-2 text-center text-2xl leading-relaxed text-foreground"
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
