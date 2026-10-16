import { currentUser } from "@clerk/nextjs/server";
import { ArrowRight02Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";

import { SignOut } from "./_components/sign-out";

// @next-codemod-ignore Cache Components adoption: this segment temporarily allows blocking.
// Remove this opt-out after verifying the segment passes validation without it.
// See: https://nextjs.org/docs/app/guides/migrating-to-cache-components
export const instant = false;

export default async function ProfilePage() {
  const user = await currentUser();
  if (!user) redirect("/sign-in");

  const name =
    [user.firstName, user.lastName].filter(Boolean).join(" ") ||
    user.username ||
    "Learner";
  const email = user.primaryEmailAddress?.emailAddress ?? null;

  return (
    <div className="mx-auto w-full max-w-lg px-5 py-8">
      <div className="flex flex-col items-center text-center">
        {user.imageUrl && (
          <Image
            src={user.imageUrl}
            alt=""
            width={88}
            height={88}
            className="size-22 rounded-full"
          />
        )}
        <h1 className="mt-4 text-xl font-bold">{name}</h1>
        {email && <p className="mt-1 text-sm text-[#f5f4ef]/50">{email}</p>}
      </div>

      {/* everything editable lives on clerk's own screen - a second copy here
          would just be two places to fix */}
      <Link
        href="/myaccount"
        className="mt-8 flex w-full items-center gap-3 rounded-2xl bg-white/5 px-4 py-4 transition-colors hover:bg-white/10"
      >
        <span className="flex-1 font-medium">Manage your account</span>
        <HugeiconsIcon icon={ArrowRight02Icon} size={18} strokeWidth={2.4} />
      </Link>

      <Link
        href="/settings"
        className="mt-2 flex w-full items-center gap-3 rounded-2xl bg-white/5 px-4 py-4 transition-colors hover:bg-white/10"
      >
        <span className="flex-1 font-medium">Notifications &amp; reminders</span>
        <HugeiconsIcon icon={ArrowRight02Icon} size={18} strokeWidth={2.4} />
      </Link>

      <SignOut />
    </div>
  );
}
