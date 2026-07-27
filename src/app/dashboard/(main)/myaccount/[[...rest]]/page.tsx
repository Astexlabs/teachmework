import { UserProfile } from "@clerk/nextjs";

// path has to be what the learner sees, not where the file sits - the app
// subdomain rewrite hides the /dashboard prefix
export default function MyAccountPage() {
  return (
    <div className="flex w-full justify-center px-4 py-8">
      <UserProfile path="/myaccount" />
    </div>
  );
}
