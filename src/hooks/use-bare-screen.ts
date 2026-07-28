"use client";

import { usePathname, useSearchParams } from "next/navigation";

/**
 * The ask screen is a room to think in, so it keeps neither the header nor the
 * bottom bar. History does - it's a list you navigate away from.
 *
 * Both paths matter: the app subdomain rewrites /learn internally, so the
 * pathname is /learn there and /dashboard/learn everywhere else.
 */
export function useBareScreen() {
  const path = usePathname();
  const params = useSearchParams();

  const onLearn = path === "/learn" || path === "/dashboard/learn";
  return onLearn && params.get("view") !== "history";
}
