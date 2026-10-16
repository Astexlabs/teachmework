import { readFileSync } from "fs";
import { join } from "path";
import type { Metadata } from "next";

// @next-codemod-ignore Cache Components adoption: this segment temporarily allows blocking.
// Remove this opt-out after verifying the segment passes validation without it.
// See: https://nextjs.org/docs/app/guides/migrating-to-cache-components
export const instant = false;

export const metadata: Metadata = {
  title: "Why Tech Skills Are No Longer Optional for Nigerians",
  description:
    "The economy has changed. Whether you hustle in Nigeria or want to work anywhere in the world, tech skill is now very important.",
};

function extractHtmlParts(raw: string) {
  const styles = raw.match(/<style>([\s\S]*?)<\/style>/)?.[1] ?? "";
  const body = raw.match(/<body>([\s\S]*?)<\/body>/)?.[1] ?? "";
  return { styles, body };
}

export default function BlogPage() {
  const raw = readFileSync(join(process.cwd(), "public/teachmework-static.html"), "utf-8");
  const { styles, body } = extractHtmlParts(raw);

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: styles }} />
      <div dangerouslySetInnerHTML={{ __html: body }} />
    </>
  );
}
