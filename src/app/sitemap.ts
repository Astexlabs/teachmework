import type { MetadataRoute } from "next";

import { pageUrl } from "#/lib/site";

// only the pages a signed-out visitor can actually reach
export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();

  return [
    { url: pageUrl("/"), lastModified: now, changeFrequency: "weekly", priority: 1 },
    { url: pageUrl("/blog"), lastModified: now, changeFrequency: "weekly", priority: 0.5 },
  ];
}
