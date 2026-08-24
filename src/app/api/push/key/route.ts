import { NextResponse } from "next/server";

// the service worker can't read env, and it needs the key to resubscribe
export async function GET() {
  const key = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
  if (!key) return NextResponse.json({ message: "push isn't set up" }, { status: 503 });

  return NextResponse.json({ key });
}
