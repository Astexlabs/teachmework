"use client";

import { useUser } from "@clerk/nextjs";
import { useMutation } from "convex/react";
import { useEffect } from "react";

import { api } from "#/server/convex/_generated/api";

export function UserSyncEffect() {
  const { user, isLoaded } = useUser();
  const upsert = useMutation(api.users.upsert);

  useEffect(() => {
    if (!isLoaded || !user) return;
    upsert({
      clerkId: user.id,
      name: user.fullName ?? user.firstName ?? "User",
      email: user.primaryEmailAddress?.emailAddress ?? "",
      image: user.imageUrl,
    });
  }, [isLoaded, upsert, user]);

  return null;
}
