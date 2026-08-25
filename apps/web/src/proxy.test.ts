import { NextRequest } from "next/server";
import { describe, expect, it } from "vitest";

import { appRewrite, blogRewrite, dashboardRedirect, needsAuth } from "./proxy";

function req(url: string, host: string) {
  return new NextRequest(url, { headers: { host } });
}

function rewrittenPath(res: ReturnType<typeof appRewrite>) {
  return new URL(res!.headers.get("x-middleware-rewrite")!).pathname;
}

describe("blogRewrite", () => {
  it("rewrites the blog subdomain root to /blog", () => {
    const res = blogRewrite(
      req("https://blog.example.com/", "blog.example.com"),
    );
    expect(res).not.toBeNull();
    expect(new URL(res!.headers.get("x-middleware-rewrite")!).pathname).toBe(
      "/blog",
    );
  });

  it("rewrites any other path on the blog subdomain to /blog", () => {
    const res = blogRewrite(
      req("https://blog.example.com/some-post", "blog.example.com"),
    );
    expect(new URL(res!.headers.get("x-middleware-rewrite")!).pathname).toBe(
      "/blog",
    );
  });

  it("preserves the query string on rewrite", () => {
    const res = blogRewrite(
      req("https://blog.example.com/?utm_source=x", "blog.example.com"),
    );
    const target = new URL(res!.headers.get("x-middleware-rewrite")!);
    expect(target.pathname).toBe("/blog");
    expect(target.searchParams.get("utm_source")).toBe("x");
  });

  it("does not rewrite when already on /blog", () => {
    const res = blogRewrite(
      req("https://blog.example.com/blog", "blog.example.com"),
    );
    expect(res).toBeNull();
  });

  it("does not touch api routes on the blog subdomain", () => {
    const res = blogRewrite(
      req("https://blog.example.com/api/tutor", "blog.example.com"),
    );
    expect(res).toBeNull();
  });

  it("does not touch trpc routes on the blog subdomain", () => {
    const res = blogRewrite(
      req("https://blog.example.com/trpc/foo", "blog.example.com"),
    );
    expect(res).toBeNull();
  });

  it("ignores non-blog subdomains", () => {
    const res = blogRewrite(req("https://app.example.com/", "app.example.com"));
    expect(res).toBeNull();
  });

  it("ignores the apex domain", () => {
    const res = blogRewrite(req("https://example.com/", "example.com"));
    expect(res).toBeNull();
  });

  it("does not treat 'blogging.example.com' as the blog subdomain", () => {
    const res = blogRewrite(
      req("https://blogging.example.com/", "blogging.example.com"),
    );
    expect(res).toBeNull();
  });

  it("is case-insensitive on the host header", () => {
    const res = blogRewrite(
      req("https://BLOG.example.com/", "BLOG.example.com"),
    );
    expect(res).not.toBeNull();
  });

  it("handles a host header with a port (local dev)", () => {
    const res = blogRewrite(
      req("http://blog.localhost:3000/", "blog.localhost:3000"),
    );
    expect(res).not.toBeNull();
    expect(new URL(res!.headers.get("x-middleware-rewrite")!).pathname).toBe(
      "/blog",
    );
  });

  it("does nothing when the host header is missing", () => {
    const res = blogRewrite(new NextRequest("https://example.com/"));
    expect(res).toBeNull();
  });
});

describe("appRewrite", () => {
  it("rewrites the app subdomain root to /dashboard", () => {
    const res = appRewrite(req("https://app.example.com/", "app.example.com"));
    expect(res).not.toBeNull();
    expect(rewrittenPath(res)).toBe("/dashboard");
  });

  it("preserves a nested path instead of collapsing it (unlike blog)", () => {
    const res = appRewrite(
      req("https://app.example.com/tests", "app.example.com"),
    );
    expect(rewrittenPath(res)).toBe("/dashboard/tests");
  });

  it("preserves a deeply nested path", () => {
    const res = appRewrite(
      req("https://app.example.com/courses/123/lessons/456", "app.example.com"),
    );
    expect(rewrittenPath(res)).toBe("/dashboard/courses/123/lessons/456");
  });

  it("preserves a trailing slash on a nested path", () => {
    const res = appRewrite(
      req("https://app.example.com/tests/", "app.example.com"),
    );
    expect(rewrittenPath(res)).toBe("/dashboard/tests/");
  });

  it("preserves the query string on rewrite", () => {
    const res = appRewrite(
      req("https://app.example.com/tests?tab=history", "app.example.com"),
    );
    const target = new URL(res!.headers.get("x-middleware-rewrite")!);
    expect(target.pathname).toBe("/dashboard/tests");
    expect(target.searchParams.get("tab")).toBe("history");
  });

  it("preserves a query string on the bare root path", () => {
    const res = appRewrite(
      req("https://app.example.com/?ref=email", "app.example.com"),
    );
    const target = new URL(res!.headers.get("x-middleware-rewrite")!);
    expect(target.pathname).toBe("/dashboard");
    expect(target.searchParams.get("ref")).toBe("email");
  });

  it("does not rewrite when already on /dashboard", () => {
    const res = appRewrite(
      req("https://app.example.com/dashboard", "app.example.com"),
    );
    expect(res).toBeNull();
  });

  it("does not double-prefix when already on a nested /dashboard path", () => {
    const res = appRewrite(
      req("https://app.example.com/dashboard/tests", "app.example.com"),
    );
    expect(res).toBeNull();
  });

  it("does not touch api routes on the app subdomain", () => {
    const res = appRewrite(
      req("https://app.example.com/api/tutor", "app.example.com"),
    );
    expect(res).toBeNull();
  });

  it("does not touch trpc routes on the app subdomain", () => {
    const res = appRewrite(
      req("https://app.example.com/trpc/foo", "app.example.com"),
    );
    expect(res).toBeNull();
  });

  it("ignores non-app subdomains", () => {
    const res = appRewrite(
      req("https://blog.example.com/", "blog.example.com"),
    );
    expect(res).toBeNull();
  });

  it("ignores the apex domain", () => {
    const res = appRewrite(req("https://example.com/tests", "example.com"));
    expect(res).toBeNull();
  });

  it("does not treat 'appliance.example.com' as the app subdomain", () => {
    const res = appRewrite(
      req("https://appliance.example.com/", "appliance.example.com"),
    );
    expect(res).toBeNull();
  });

  it("does not treat 'myapp.example.com' as the app subdomain", () => {
    const res = appRewrite(
      req("https://myapp.example.com/", "myapp.example.com"),
    );
    expect(res).toBeNull();
  });

  it("is case-insensitive on the host header", () => {
    const res = appRewrite(
      req("https://APP.example.com/Tests", "APP.example.com"),
    );
    expect(res).not.toBeNull();
    expect(rewrittenPath(res)).toBe("/dashboard/Tests");
  });

  it("handles a host header with a port (local dev)", () => {
    const res = appRewrite(
      req("http://app.localhost:3000/tests", "app.localhost:3000"),
    );
    expect(res).not.toBeNull();
    expect(rewrittenPath(res)).toBe("/dashboard/tests");
  });

  it("does nothing when the host header is missing", () => {
    const res = appRewrite(new NextRequest("https://example.com/tests"));
    expect(res).toBeNull();
  });
});

describe("appRewrite self-corrects app.www.<domain>", () => {
  it("redirects app.www.<domain> root to clean app.<domain>", () => {
    const res = appRewrite(
      req("https://app.www.example.com/", "app.www.example.com"),
    );
    expect(res).not.toBeNull();
    const url = new URL(res!.headers.get("location")!);
    expect(url.host).toBe("app.example.com");
    expect(url.pathname).toBe("/");
  });

  it("redirects app.www.<domain> with path to clean app.<domain>", () => {
    const res = appRewrite(
      req("https://app.www.example.com/tests", "app.www.example.com"),
    );
    const url = new URL(res!.headers.get("location")!);
    expect(url.host).toBe("app.example.com");
    expect(url.pathname).toBe("/tests");
  });

  it("redirects app.www.<domain> /dashboard to clean app.<domain> /dashboard (no rewrite)", () => {
    const res = appRewrite(
      req("https://app.www.example.com/dashboard", "app.www.example.com"),
    );
    const url = new URL(res!.headers.get("location")!);
    expect(url.host).toBe("app.example.com");
    expect(url.pathname).toBe("/dashboard");
  });

  it("redirects app.www.<domain> API routes too (www needs fixing regardless)", () => {
    const res = appRewrite(
      req("https://app.www.example.com/api/tutor", "app.www.example.com"),
    );
    expect(res).not.toBeNull();
    const url = new URL(res!.headers.get("location")!);
    expect(url.host).toBe("app.example.com");
  });

  it("does not redirect a clean app.<domain>", () => {
    const res = appRewrite(req("https://app.example.com/", "app.example.com"));
    expect(res).not.toBeNull();
    expect(res!.headers.get("location")).toBeNull();
  });

  it("uses a permanent (308) redirect for the self-correction", () => {
    const res = appRewrite(
      req("https://app.www.example.com/", "app.www.example.com"),
    );
    expect(res!.status).toBe(308);
  });
});

describe("blog and app rewrites do not cross-contaminate", () => {
  it("blogRewrite ignores the app subdomain", () => {
    const res = blogRewrite(
      req("https://app.example.com/tests", "app.example.com"),
    );
    expect(res).toBeNull();
  });

  it("appRewrite ignores the blog subdomain", () => {
    const res = appRewrite(
      req("https://blog.example.com/some-post", "blog.example.com"),
    );
    expect(res).toBeNull();
  });
});

function redirectUrl(res: ReturnType<typeof dashboardRedirect>) {
  return new URL(res!.headers.get("location")!);
}

describe("dashboardRedirect", () => {
  it("redirects /dashboard on the main domain to the app subdomain root", () => {
    const res = dashboardRedirect(
      req("https://example.com/dashboard", "example.com"),
    );
    expect(res).not.toBeNull();
    const url = redirectUrl(res);
    expect(url.host).toBe("app.example.com");
    expect(url.pathname).toBe("/");
  });

  it("preserves a nested path across the redirect", () => {
    const res = dashboardRedirect(
      req("https://example.com/dashboard/tests", "example.com"),
    );
    const url = redirectUrl(res);
    expect(url.host).toBe("app.example.com");
    expect(url.pathname).toBe("/tests");
  });

  it("preserves a deeply nested path across the redirect", () => {
    const res = dashboardRedirect(
      req(
        "https://example.com/dashboard/courses/123/lessons/456",
        "example.com",
      ),
    );
    const url = redirectUrl(res);
    expect(url.pathname).toBe("/courses/123/lessons/456");
  });

  it("strips a 'www' host instead of doubling it up (Vercel redirects apex to www first)", () => {
    const res = dashboardRedirect(
      req("https://www.example.com/dashboard", "www.example.com"),
    );
    const url = redirectUrl(res);
    expect(url.host).toBe("app.example.com");
    expect(url.pathname).toBe("/");
  });

  it("strips 'www' and preserves a nested path", () => {
    const res = dashboardRedirect(
      req("https://www.example.com/dashboard/tests", "www.example.com"),
    );
    const url = redirectUrl(res);
    expect(url.host).toBe("app.example.com");
    expect(url.pathname).toBe("/tests");
  });

  it("preserves the query string across the redirect", () => {
    const res = dashboardRedirect(
      req("https://example.com/dashboard/tests?tab=history", "example.com"),
    );
    const url = redirectUrl(res);
    expect(url.pathname).toBe("/tests");
    expect(url.searchParams.get("tab")).toBe("history");
  });

  it("uses a permanent (308) redirect", () => {
    const res = dashboardRedirect(
      req("https://example.com/dashboard", "example.com"),
    );
    expect(res!.status).toBe(308);
  });

  it("does nothing on paths outside /dashboard", () => {
    const res = dashboardRedirect(req("https://example.com/", "example.com"));
    expect(res).toBeNull();
  });

  it("does not false-positive on a path that merely starts with 'dashboard'", () => {
    const res = dashboardRedirect(
      req("https://example.com/dashboardish", "example.com"),
    );
    expect(res).toBeNull();
  });

  it("does not redirect when already on the app subdomain (no loop)", () => {
    const res = dashboardRedirect(
      req("https://app.example.com/dashboard", "app.example.com"),
    );
    expect(res).toBeNull();
  });

  it("does not redirect a nested /dashboard path already on the app subdomain", () => {
    const res = dashboardRedirect(
      req("https://app.example.com/dashboard/tests", "app.example.com"),
    );
    expect(res).toBeNull();
  });

  it("preserves the port for local dev", () => {
    const res = dashboardRedirect(
      req("http://localhost:3000/dashboard/tests", "localhost:3000"),
    );
    const url = redirectUrl(res);
    expect(url.host).toBe("app.localhost:3000");
    expect(url.pathname).toBe("/tests");
  });

  it("is case-insensitive on the host header", () => {
    const res = dashboardRedirect(
      req("https://EXAMPLE.com/dashboard", "EXAMPLE.com"),
    );
    expect(res).not.toBeNull();
    expect(redirectUrl(res).host).toBe("app.example.com");
  });

  it("does nothing when the host header is missing", () => {
    const res = dashboardRedirect(
      new NextRequest("https://example.com/dashboard"),
    );
    expect(res).toBeNull();
  });
});

describe("needsAuth", () => {
  it("gates the app subdomain", () => {
    expect(needsAuth(req("https://app.example.com/tests", "app.example.com"))).toBe(true);
  });

  it("gates the app subdomain root", () => {
    expect(needsAuth(req("https://app.example.com/", "app.example.com"))).toBe(true);
  });

  it("leaves the marketing site open", () => {
    expect(needsAuth(req("https://example.com/pricing", "example.com"))).toBe(false);
  });

  it("leaves the blog open", () => {
    expect(needsAuth(req("https://blog.example.com/post", "blog.example.com"))).toBe(false);
  });

  it("skips api routes so convex and webhooks answer for themselves", () => {
    expect(needsAuth(req("https://app.example.com/api/hook", "app.example.com"))).toBe(false);
    expect(needsAuth(req("https://app.example.com/trpc/x", "app.example.com"))).toBe(false);
  });

  it("lets app.www bounce to the clean host before asking anyone to sign in", () => {
    expect(needsAuth(req("https://app.www.example.com/tests", "app.www.example.com"))).toBe(false);
  });

  it("gates app.localhost in dev", () => {
    expect(needsAuth(req("http://app.localhost:3000/", "app.localhost:3000"))).toBe(true);
  });
});

describe("auth pages", () => {
  // gated, they would redirect to themselves; rewritten, they would land under
  // /dashboard where no page exists. both failures look like a broken login.
  it("never gates sign-in or sign-up", () => {
    expect(needsAuth(req("https://app.example.com/sign-in", "app.example.com"))).toBe(false);
    expect(needsAuth(req("https://app.example.com/sign-up", "app.example.com"))).toBe(false);
  });

  it("never gates the catch-all segments clerk routes through", () => {
    expect(
      needsAuth(req("https://app.example.com/sign-in/factor-one", "app.example.com")),
    ).toBe(false);
    expect(
      needsAuth(req("https://app.example.com/sign-up/verify-email-address", "app.example.com")),
    ).toBe(false);
  });

  it("leaves them at the root instead of rewriting into /dashboard", () => {
    expect(appRewrite(req("https://app.example.com/sign-in", "app.example.com"))).toBeNull();
    expect(
      appRewrite(req("https://app.example.com/sign-up/verify-email-address", "app.example.com")),
    ).toBeNull();
  });

  it("still gates everything else on the app subdomain", () => {
    expect(needsAuth(req("https://app.example.com/myaccount", "app.example.com"))).toBe(true);
    expect(needsAuth(req("https://app.example.com/profile", "app.example.com"))).toBe(true);
  });

  // a lesson called "sign-in-sheets" must not fall through the gate
  it("only matches the whole segment", () => {
    expect(
      needsAuth(req("https://app.example.com/sign-in-sheets", "app.example.com")),
    ).toBe(true);
  });
});
