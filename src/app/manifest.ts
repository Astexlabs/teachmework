import type { MetadataRoute } from "next";

import { site } from "#/lib/site";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: site.name,
    short_name: site.name,
    description: site.description,
    lang: "en",
    dir: "ltr",
    // the app subdomain serves this same file, so everything stays relative
    start_url: "/?utm_source=pwa",
    scope: "/",
    display: "standalone",
    display_override: ["standalone", "minimal-ui"],
    orientation: "portrait",
    background_color: site.themeColor,
    theme_color: site.themeColor,
    categories: ["education", "productivity"],
    launch_handler: { client_mode: "navigate-existing" },
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    shortcuts: [
      { name: "Ask something", short_name: "Ask", url: "/learn" },
      { name: "Courses", short_name: "Courses", url: "/courses" },
      { name: "Tests", short_name: "Tests", url: "/tests" },
    ],
  };
}
