import type { MetadataRoute } from "next";

import { pageUrl } from "#/lib/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      // everything past the sign-in is per-person, so there's nothing in it
      // for a crawler and plenty of it to waste a budget on
      disallow: ["/api/", "/dashboard/", "/myaccount/", "/settings", "/sign-in", "/sign-up"],
    },
    sitemap: pageUrl("/sitemap.xml"),
    host: pageUrl("/"),
  };
}
