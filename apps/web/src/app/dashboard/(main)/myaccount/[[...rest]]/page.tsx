import { UserProfile } from "@clerk/nextjs";

// @next-codemod-ignore Cache Components adoption: this segment temporarily allows blocking.
// Remove this opt-out after verifying the segment passes validation without it.
// See: https://nextjs.org/docs/app/guides/migrating-to-cache-components
export const instant = false;

// path has to be what the learner sees, not where the file sits - the app
// subdomain rewrite hides the /dashboard prefix
export default function MyAccountPage() {
  return (
    <div className="flex w-full justify-center px-4 py-8">
      <UserProfile path="/myaccount" />
    </div>
  );
}
