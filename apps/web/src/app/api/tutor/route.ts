import { NextResponse } from "next/server";

import type { LearnerProfileForUi } from "@teachmework/core/learner/recommendations";
import { buildTutorReply } from "@teachmework/core/tutor/reply";

const validModes = new Set(["plan", "quiz", "explain", "search"]);

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const mode = body?.mode;

  if (!validModes.has(mode)) {
    return NextResponse.json({ message: "bad tutor mode" }, { status: 400 });
  }

  const profile = body?.profile as LearnerProfileForUi | null;
  const message = typeof body?.message === "string" ? body.message : "";

  return NextResponse.json(
    buildTutorReply({
      mode,
      message,
      profile,
    }),
  );
}
