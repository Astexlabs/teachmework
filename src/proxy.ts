import { clerkMiddleware } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

function blogRewrite(request: NextRequest) {
  const host = request.headers.get("host") ?? "";
  if (!host.startsWith("blog.")) return null;
  if (request.nextUrl.pathname === "/blog") return null;

  // Use new URL with request.url as base so the rewrite stays internal
  // and doesn't carry the blog subdomain into the routing table
  const target = new URL("/blog", request.url);
  return NextResponse.rewrite(target);
}

export const proxy = clerkMiddleware((auth, request) => {
  const rewrite = blogRewrite(request);
  if (rewrite) return rewrite;
});

export const config = {
  matcher: [
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    "/(api|trpc)(.*)",
  ],
};
