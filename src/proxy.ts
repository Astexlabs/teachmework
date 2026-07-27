import { clerkMiddleware } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

function hostHeader(request: NextRequest) {
  return (request.headers.get("host") ?? "").toLowerCase();
}

function subdomainOf(request: NextRequest) {
  return hostHeader(request).split(":")[0].split(".")[0];
}

// Our own sign-in and sign-up, which have to sit outside both the app rewrite
// and the gate: rewritten they'd land under /dashboard where no page exists,
// and gated they'd redirect to themselves forever.
export function isAuthPath(pathname: string) {
  return ["/sign-in", "/sign-up"].some(
    (p) => pathname === p || pathname.startsWith(`${p}/`),
  );
}

export function blogRewrite(request: NextRequest) {
  if (subdomainOf(request) !== "blog") return null;

  const { pathname, search } = request.nextUrl;
  if (pathname === "/blog" || pathname.startsWith("/api") || pathname.startsWith("/trpc")) {
    return null;
  }

  // Use new URL with request.url as base so the rewrite stays internal
  // and doesn't carry the blog subdomain into the routing table
  const target = new URL(`/blog${search}`, request.url);
  return NextResponse.rewrite(target);
}

// app.<domain> mirrors everything under /dashboard, path for path, so the
// dashboard reads as its own app instead of a path on the marketing site.
export function appRewrite(request: NextRequest) {
  if (subdomainOf(request) !== "app") return null;

  // Self-correct: if somehow on app.www.<domain> (from Vercel's platform
  // redirect interacting with our app subdomain), bounce to clean app.<domain>.
  const host = hostHeader(request);
  if (host.startsWith("app.www.")) {
    const url = request.nextUrl.clone();
    url.host = host.replace(/^app\.www\./, "app.");
    return NextResponse.redirect(url, 308);
  }

  const { pathname, search } = request.nextUrl;
  if (pathname.startsWith("/api") || pathname.startsWith("/trpc")) return null;
  if (isAuthPath(pathname)) return null;
  // Already-prefixed hits (a stray /dashboard link clicked while on the app
  // subdomain) resolve directly - don't double up the prefix.
  if (pathname === "/dashboard" || pathname.startsWith("/dashboard/")) return null;

  const target = new URL(`/dashboard${pathname === "/" ? "" : pathname}${search}`, request.url);
  return NextResponse.rewrite(target);
}

// Direct /dashboard hits on any other host permanently move to the app
// subdomain, so app. becomes the one canonical way in.
export function dashboardRedirect(request: NextRequest) {
  if (subdomainOf(request) === "app") return null;

  const { pathname } = request.nextUrl;
  if (pathname !== "/dashboard" && !pathname.startsWith("/dashboard/")) return null;

  const host = hostHeader(request);
  if (!host) return null;

  // Vercel redirects the apex to www before this middleware ever runs, so
  // "www" needs stripping here too - otherwise this doubles up into the
  // unroutable app.www.<domain>.
  const rootHost = host.startsWith("www.") ? host.slice(4) : host;

  const url = request.nextUrl.clone();
  url.host = `app.${rootHost}`;
  // Platform redirects can bounce through www, producing
  // app.www.<domain>. Catch and clean it up defensively.
  if (url.hostname.startsWith("app.www.")) {
    url.hostname = "app." + url.hostname.slice("app.www.".length);
  }
  url.pathname = pathname === "/dashboard" ? "/" : pathname.slice("/dashboard".length);
  return NextResponse.redirect(url, 308);
}

// The app subdomain is the signed-in surface, so the gate lives here and
// nothing downstream has to ask again. Sending people through Clerk's hosted
// sign-in also runs its handshake on app.<domain> itself - a modal on the
// marketing site only ever establishes the session on that host, which is why
// arriving at the app subdomain afterwards can look signed out.
export function needsAuth(request: NextRequest) {
  if (subdomainOf(request) !== "app") return false;
  if (hostHeader(request).startsWith("app.www.")) return false;

  const { pathname } = request.nextUrl;
  if (isAuthPath(pathname)) return false;
  return !pathname.startsWith("/api") && !pathname.startsWith("/trpc");
}

export const proxy = clerkMiddleware(async (auth, request) => {
  const blog = blogRewrite(request);
  if (blog) return blog;

  if (needsAuth(request)) await auth.protect();

  const app = appRewrite(request);
  if (app) return app;

  const dashboard = dashboardRedirect(request);
  if (dashboard) return dashboard;
});

export const config = {
  matcher: [
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    "/(api|trpc)(.*)",
  ],
};
