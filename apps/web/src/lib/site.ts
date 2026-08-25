const fallback = "https://teachmework.com";

/** One place for the things metadata, the manifest and the sitemap all repeat. */
export const site = {
  name: "TeachMeWork",
  url: (process.env.NEXT_PUBLIC_SITE_URL ?? fallback).replace(/\/$/, ""),
  tagline: "Skills-first STEM tutorials for big ambitions",
  description:
    "Skills-first STEM tutorials for big ambitions - guided practice, timed tests, and progress that's easier to trust.",
  // the app itself is dark, and the browser chrome should match it
  themeColor: "#141412",
};

export const pageUrl = (path = "/") => new URL(path, site.url).toString();
