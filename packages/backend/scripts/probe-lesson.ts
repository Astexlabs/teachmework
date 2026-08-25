import { createGoogleGenerativeAI } from "@ai-sdk/google";
import type { LanguageModel } from "ai";

import { buildLesson, lessonModel, modelId } from "../src/agent";

process.loadEnvFile(new URL("../../.env.local", import.meta.url).pathname);

const [modelArg, ...words] = process.argv.slice(2);
if (modelArg) process.env.LESSON_MODEL = modelArg;

const request = words.join(" ") || "teach me long division";

// gemini ids go straight to google, everything else down the openrouter path
const isGemini = modelId().startsWith("gemini");

const pickModel = (): LanguageModel => {
  if (!isGemini) return lessonModel();

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new Error("GEMINI_API_KEY isn't set - export it first");

  return createGoogleGenerativeAI({ apiKey })(modelId());
};

// the sdk hides the model's actual reply inside the error when parsing fails,
// which is the only place to see what it really sent back
const rawFrom = (err: unknown) => {
  const e = err as { text?: string; cause?: unknown };
  return e?.text ?? (e?.cause as { text?: string })?.text ?? null;
};

const main = async () => {
  console.log(`model  ${modelId()}`);
  console.log(`via    ${isGemini ? "google" : (process.env.LESSON_BASE_URL ?? "ai gateway")}`);
  console.log(`ask    ${request}\n`);

  const started = Date.now();
  let n = 0;

  try {
    const out = await buildLesson({
      model: pickModel(),
      request,
      onAttempt: (raw) => {
        n++;
        console.log(`--- attempt ${n} parsed ---`);
        console.log(raw);
        console.log();
      },
    });

    console.log(`--- done in ${Date.now() - started}ms ---`);
    console.log(`attempts ${out.attempts}`);
    console.log(`tokens   in ${out.usage?.inputTokens ?? "?"} out ${out.usage?.outputTokens ?? "?"}`);

    if (out.errors.length) {
      console.log(`\nschema griped:`);
      for (const e of out.errors) console.log(`  - ${e}`);
    }

    if (!out.lesson) {
      console.log("\nno usable lesson - it never got the slides right");
      return;
    }

    console.log(`\ntitle  ${out.lesson.title}`);
    out.lesson.slides.forEach((s, i) => {
      console.log(`  ${i + 1}. ${JSON.stringify(s).slice(0, 160)}`);
    });
  } catch (err) {
    console.log(`--- blew up after ${Date.now() - started}ms ---`);
    console.log(String(err));

    const raw = rawFrom(err);
    if (raw) {
      console.log(`\nwhat the model actually sent:`);
      console.log(raw);
    }
  }
};

main();
