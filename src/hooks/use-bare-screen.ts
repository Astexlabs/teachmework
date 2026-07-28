"use client";

import { usePathname } from "next/navigation";

/**
 * /learn keeps neither the header nor the bottom bar - it carries its own back
 * button and tabs, and two sets of chrome on one screen is one too many.
 *
 * Both paths matter: the app subdomain rewrites /learn internally, so the
 * pathname is /learn there and /dashboard/learn everywhere else.
 */
export function useBareScreen() {
  const path = usePathname();
  return path === "/learn" || path === "/dashboard/learn";
}
