import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "TeachMeWork",
    short_name: "TeachMeWork",
    description: "A mobile-first study platform for guided practice, timed tests, and calmer progress.",
    start_url: "/",
    display: "standalone",
    background_color: "#f7f6f1",
    theme_color: "#123b32",
    icons: [
      {
        src: "/favicon.ico",
        sizes: "48x48",
        type: "image/x-icon",
      },
    ],
  };
}
