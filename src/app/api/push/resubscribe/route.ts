import { ConvexHttpClient } from "convex/browser";
import { NextResponse } from "next/server";

import { api } from "#/server/convex/_generated/api";

const str = (v: unknown) => (typeof v === "string" && v.length > 0 ? v : null);

export async function POST(req: Request) {
  const body: unknown = await req.json().catch(() => null);
  const b = (body ?? {}) as Record<string, unknown>;

  const oldEndpoint = str(b.oldEndpoint);
  const endpoint = str(b.endpoint);
  const p256dh = str(b.p256dh);
  const auth = str(b.auth);

  if (!oldEndpoint || !endpoint || !p256dh || !auth) {
    return NextResponse.json({ message: "need both endpoints and the keys" }, { status: 400 });
  }

  const url = process.env.NEXT_PUBLIC_CONVEX_URL;
  if (!url) return NextResponse.json({ message: "no backend" }, { status: 503 });

  await new ConvexHttpClient(url).mutation(api.pushSubscriptions.swap, {
    oldEndpoint,
    endpoint,
    p256dh,
    auth,
  });

  return NextResponse.json({ ok: true });
}
