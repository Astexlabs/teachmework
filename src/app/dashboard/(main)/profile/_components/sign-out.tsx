"use client";

import { useClerk } from "@clerk/nextjs";

/**
 * signOut directly rather than <SignOutButton> wrapping our own button: the
 * page is a server component, so the child crosses the boundary serialised and
 * clerk sees more than the single child it allows.
 */
export function SignOut() {
  const { signOut } = useClerk();

  return (
    <button
      type="button"
      onClick={() => void signOut({ redirectUrl: "/sign-in" })}
      className="mt-3 w-full rounded-2xl px-4 py-4 text-left font-medium text-red-400 transition-colors hover:bg-white/5"
    >
      Sign out
    </button>
  );
}
